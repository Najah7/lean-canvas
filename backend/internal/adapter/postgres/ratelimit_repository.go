package postgres

import (
	"context"
	"errors"
	"time"

	db "github.com/Najah7/lean-canvas/backend/db/sqlc"
	"github.com/Najah7/lean-canvas/backend/internal/ratelimit"
	"github.com/jackc/pgx/v5"
)

type ratelimitRepository struct {
	queries *db.Queries
}

func (r *ratelimitRepository) FindByEndpoint(ctx context.Context, endpoint ratelimit.Endpoint) (ratelimit.Ratelimit, error) {
	row, err := r.queries.GetRatelimit(ctx, db.GetRatelimitParams{Method: endpoint.Method, Path: endpoint.Path})
	if errors.Is(err, pgx.ErrNoRows) {
		return ratelimit.Ratelimit{}, ratelimit.ErrRatelimitNotFound
	}
	if err != nil {
		return ratelimit.Ratelimit{}, err
	}

	return ratelimit.Ratelimit{
		Endpoint:    ratelimit.Endpoint{Method: row.Method, Path: row.Path},
		Window:      time.Duration(row.WindowSeconds) * time.Second,
		MaxRequests: int(row.MaxRequests),
	}, nil
}
