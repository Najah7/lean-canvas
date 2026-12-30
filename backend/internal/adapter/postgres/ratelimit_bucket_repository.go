package postgres

import (
	"context"
	"errors"

	db "github.com/Najah7/lean-canvas/backend/db/sqlc"
	"github.com/Najah7/lean-canvas/backend/internal/ratelimit"
	"github.com/jackc/pgx/v5"
)

type ratelimitBucketRepository struct {
	queries *db.Queries
}

func (r *ratelimitBucketRepository) FindBySubject(ctx context.Context, userID, endpoint string) (ratelimit.Bucket, error) {
	row, err := r.queries.GetRatelimitBucket(ctx, db.GetRatelimitBucketParams{UserID: userID, Endpoint: endpoint})
	if errors.Is(err, pgx.ErrNoRows) {
		return ratelimit.Bucket{}, ratelimit.ErrBucketNotFound
	}
	if err != nil {
		return ratelimit.Bucket{}, err
	}

	return ratelimit.Bucket{
		Subject:      row.UserID,
		Endpoint:     row.Endpoint,
		RequestCount: int(row.RequestCount),
		ExpireAt:     row.ExpireAt,
	}, nil
}

func (r *ratelimitBucketRepository) SaveIfAbsent(ctx context.Context, bucket ratelimit.Bucket) error {
	return r.queries.CreateRatelimitBucketIfAbsent(ctx, db.CreateRatelimitBucketIfAbsentParams{
		UserID:       bucket.Subject,
		Endpoint:     bucket.Endpoint,
		RequestCount: int32(bucket.RequestCount),
		ExpireAt:     bucket.ExpireAt,
	})
}

func (r *ratelimitBucketRepository) Lock(ctx context.Context, userID, endpoint string) error {
	_, err := r.queries.LockRatelimitBucket(ctx, db.LockRatelimitBucketParams{UserID: userID, Endpoint: endpoint})
	if errors.Is(err, pgx.ErrNoRows) {
		return ratelimit.ErrBucketNotFound
	}
	return err
}

func (r *ratelimitBucketRepository) Replace(ctx context.Context, bucket ratelimit.Bucket) error {
	return r.queries.UpdateRatelimitBucket(ctx, db.UpdateRatelimitBucketParams{
		UserID:       bucket.Subject,
		Endpoint:     bucket.Endpoint,
		RequestCount: int32(bucket.RequestCount),
		ExpireAt:     bucket.ExpireAt,
	})
}
