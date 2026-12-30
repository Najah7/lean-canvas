package ratelimit

import "context"

type Store interface {
	Ratelimits() RatelimitRepository
	// Counted by user ID.
	UserBuckets() BucketRepository
	// Counted by client IP address.
	IPBuckets() BucketRepository
	// Only the Store passed to fn takes part in the transaction.
	WithinTx(ctx context.Context, fn func(Store) error) error
}

type RatelimitRepository interface {
	FindByEndpoint(ctx context.Context, endpoint Endpoint) (Ratelimit, error)
}

type BucketRepository interface {
	FindBySubject(ctx context.Context, subject string, endpoint Endpoint) (Bucket, error)
	// Keeps the stored bucket if there is one. A row has to exist before it can be locked.
	SaveIfAbsent(ctx context.Context, bucket Bucket) error
	// Keeps others from counting on the bucket until the transaction ends.
	Lock(ctx context.Context, subject string, endpoint Endpoint) error
	Replace(ctx context.Context, bucket Bucket) error
}
