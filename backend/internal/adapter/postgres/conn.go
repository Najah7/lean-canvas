package postgres

import (
	"context"

	db "github.com/Najah7/lean-canvas/backend/db/sqlc"
	"github.com/jackc/pgx/v5"
)

// An interface rather than the pool, so that a store also works over a transaction in WithinTx.
type conn interface {
	db.DBTX
	Begin(ctx context.Context) (pgx.Tx, error)
}
