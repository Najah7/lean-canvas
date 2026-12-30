package postgres

import (
	"context"

	db "github.com/Najah7/lean-canvas/backend/db/sqlc"
	"github.com/Najah7/lean-canvas/backend/internal/ratelimit"
	"github.com/jackc/pgx/v5"
)

type RatelimitStore struct {
	conn    conn
	queries *db.Queries
}

func NewRatelimitStore(conn conn) *RatelimitStore {
	return &RatelimitStore{conn: conn, queries: db.New(conn)}
}

func (s *RatelimitStore) WithinTx(ctx context.Context, fn func(ratelimit.Store) error) error {
	return pgx.BeginFunc(ctx, s.conn, func(tx pgx.Tx) error {
		return fn(NewRatelimitStore(tx))
	})
}

func (s *RatelimitStore) Ratelimits() ratelimit.RatelimitRepository {
	return &ratelimitRepository{queries: s.queries}
}

func (s *RatelimitStore) UserBuckets() ratelimit.BucketRepository {
	return &ratelimitBucketRepository{queries: s.queries}
}

func (s *RatelimitStore) IPBuckets() ratelimit.BucketRepository {
	return &ratelimitIPBucketRepository{queries: s.queries}
}
