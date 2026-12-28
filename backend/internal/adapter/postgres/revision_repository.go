package postgres

import (
	"context"
	"errors"
	"fmt"

	db "github.com/Najah7/lean-canvas/backend/db/sqlc"
	"github.com/Najah7/lean-canvas/backend/internal/canvas"
	"github.com/jackc/pgx/v5"
)

type revisionRepository struct {
	queries *db.Queries
}

func (r *revisionRepository) FindByID(ctx context.Context, revisionID string) (canvas.Revision, error) {
	row, err := r.queries.GetCanvasRevision(ctx, revisionID)
	if errors.Is(err, pgx.ErrNoRows) {
		return canvas.Revision{}, canvas.ErrRevisionNotFound
	}
	if err != nil {
		return canvas.Revision{}, err
	}
	blockRows, err := r.queries.ListCanvasRevisionBlocksByRevisionID(ctx, revisionID)
	if err != nil {
		return canvas.Revision{}, err
	}

	blocks := canvas.Blocks{}
	fields := blockFields(&blocks)
	for _, block := range blockRows {
		field, ok := fields[block.BlockTypeKey]
		if !ok {
			return canvas.Revision{}, fmt.Errorf("unknown block type %q", block.BlockTypeKey)
		}
		*field = block.Content
	}
	return canvas.Revision{ID: row.ID, CanvasID: row.CanvasID, Blocks: blocks, CreatedAt: row.CreatedAt}, nil
}

func (r *revisionRepository) FindByCanvasID(ctx context.Context, canvasID string) ([]canvas.RevisionSummary, error) {
	rows, err := r.queries.ListCanvasRevisionsByCanvasID(ctx, canvasID)
	if err != nil {
		return nil, err
	}

	summaries := make([]canvas.RevisionSummary, 0, len(rows))
	for _, row := range rows {
		summaries = append(summaries, canvas.RevisionSummary{ID: row.ID, CreatedAt: row.CreatedAt})
	}
	return summaries, nil
}

func (r *revisionRepository) Save(ctx context.Context, revision canvas.Revision) error {
	if _, err := r.queries.CreateCanvasRevision(ctx, db.CreateCanvasRevisionParams{ID: revision.ID, CanvasID: revision.CanvasID}); err != nil {
		return err
	}
	for key, content := range blockContents(revision.Blocks) {
		if _, err := r.queries.CreateCanvasRevisionBlock(ctx, db.CreateCanvasRevisionBlockParams{RevisionID: revision.ID, BlockTypeKey: key, Content: content}); err != nil {
			return err
		}
	}
	return nil
}
