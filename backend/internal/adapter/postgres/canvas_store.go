package postgres

import (
	"context"

	db "github.com/Najah7/lean-canvas/backend/db/sqlc"
	"github.com/Najah7/lean-canvas/backend/internal/canvas"
	"github.com/jackc/pgx/v5"
)

type CanvasStore struct {
	conn    conn
	queries *db.Queries
}

func NewCanvasStore(conn conn) *CanvasStore {
	return &CanvasStore{conn: conn, queries: db.New(conn)}
}

func (s *CanvasStore) WithinTx(ctx context.Context, fn func(canvas.Store) error) error {
	return pgx.BeginFunc(ctx, s.conn, func(tx pgx.Tx) error {
		return fn(NewCanvasStore(tx))
	})
}

func (s *CanvasStore) Canvases() canvas.CanvasRepository {
	return &canvasRepository{queries: s.queries}
}

func (s *CanvasStore) Revisions() canvas.RevisionRepository {
	return &revisionRepository{queries: s.queries}
}
