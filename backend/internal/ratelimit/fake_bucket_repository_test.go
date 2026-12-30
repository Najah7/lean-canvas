package ratelimit

import (
	"context"
	"slices"
)

type fakeBucketRepository struct {
	buckets []Bucket
}

func (r *fakeBucketRepository) index(subject, endpoint string) int {
	return slices.IndexFunc(r.buckets, func(b Bucket) bool {
		return b.Subject == subject && b.Endpoint == endpoint
	})
}

func (r *fakeBucketRepository) FindBySubject(_ context.Context, subject, endpoint string) (Bucket, error) {
	i := r.index(subject, endpoint)
	if i < 0 {
		return Bucket{}, ErrBucketNotFound
	}
	return r.buckets[i], nil
}

func (r *fakeBucketRepository) SaveIfAbsent(_ context.Context, bucket Bucket) error {
	if r.index(bucket.Subject, bucket.Endpoint) < 0 {
		r.buckets = append(r.buckets, bucket)
	}
	return nil
}

func (r *fakeBucketRepository) Lock(context.Context, string, string) error { return nil }

func (r *fakeBucketRepository) Replace(_ context.Context, bucket Bucket) error {
	r.buckets[r.index(bucket.Subject, bucket.Endpoint)] = bucket
	return nil
}
