package ratelimit

import (
	"context"
	"time"
)

// The repositories have to belong to one transaction, which keeps the bucket locked until the count is stored.
func consume(ctx context.Context, ratelimits RatelimitRepository, buckets BucketRepository, subject string, endpoint Endpoint) (retryAfter time.Duration, err error) {
	ratelimit, err := ratelimits.FindByEndpoint(ctx, endpoint)
	if err != nil {
		return 0, err
	}
	if err := buckets.SaveIfAbsent(ctx, NewBucket(subject, ratelimit, time.Now())); err != nil {
		return 0, err
	}
	// Locked before reading, so that requests made at once are not counted as one.
	if err := buckets.Lock(ctx, subject, endpoint); err != nil {
		return 0, err
	}
	bucket, err := buckets.FindBySubject(ctx, subject, endpoint)
	if err != nil {
		return 0, err
	}
	now := time.Now()
	consumed, err := bucket.Consume(ratelimit, now)
	if err != nil {
		return consumed.ExpireAt.Sub(now), err
	}
	return 0, buckets.Replace(ctx, consumed)
}
