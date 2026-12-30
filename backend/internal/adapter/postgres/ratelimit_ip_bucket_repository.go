package postgres

import (
	"context"
	"errors"

	db "github.com/Najah7/lean-canvas/backend/db/sqlc"
	"github.com/Najah7/lean-canvas/backend/internal/ratelimit"
	"github.com/jackc/pgx/v5"
)

type ratelimitIPBucketRepository struct {
	queries *db.Queries
}

func (r *ratelimitIPBucketRepository) FindBySubject(ctx context.Context, ipAddress, endpoint string) (ratelimit.Bucket, error) {
	row, err := r.queries.GetRatelimitIPBucket(ctx, db.GetRatelimitIPBucketParams{IpAddress: ipAddress, Endpoint: endpoint})
	if errors.Is(err, pgx.ErrNoRows) {
		return ratelimit.Bucket{}, ratelimit.ErrBucketNotFound
	}
	if err != nil {
		return ratelimit.Bucket{}, err
	}

	return ratelimit.Bucket{
		Subject:      row.IpAddress,
		Endpoint:     row.Endpoint,
		RequestCount: int(row.RequestCount),
		ExpireAt:     row.ExpireAt,
	}, nil
}

func (r *ratelimitIPBucketRepository) SaveIfAbsent(ctx context.Context, bucket ratelimit.Bucket) error {
	return r.queries.CreateRatelimitIPBucketIfAbsent(ctx, db.CreateRatelimitIPBucketIfAbsentParams{
		IpAddress:    bucket.Subject,
		Endpoint:     bucket.Endpoint,
		RequestCount: int32(bucket.RequestCount),
		ExpireAt:     bucket.ExpireAt,
	})
}

func (r *ratelimitIPBucketRepository) Lock(ctx context.Context, ipAddress, endpoint string) error {
	_, err := r.queries.LockRatelimitIPBucket(ctx, db.LockRatelimitIPBucketParams{IpAddress: ipAddress, Endpoint: endpoint})
	if errors.Is(err, pgx.ErrNoRows) {
		return ratelimit.ErrBucketNotFound
	}
	return err
}

func (r *ratelimitIPBucketRepository) Replace(ctx context.Context, bucket ratelimit.Bucket) error {
	return r.queries.UpdateRatelimitIPBucket(ctx, db.UpdateRatelimitIPBucketParams{
		IpAddress:    bucket.Subject,
		Endpoint:     bucket.Endpoint,
		RequestCount: int32(bucket.RequestCount),
		ExpireAt:     bucket.ExpireAt,
	})
}
