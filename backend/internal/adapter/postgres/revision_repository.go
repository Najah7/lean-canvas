package postgres

import (
	"context"
	"errors"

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

	contents := map[string]string{}
	for _, block := range blockRows {
		contents[block.BlockTypeKey] = block.Content
	}
	return row2revision(row, contents)
}

func (r *revisionRepository) FindByCanvasID(ctx context.Context, canvasID string) ([]canvas.Revision, error) {
	rows, err := r.queries.ListCanvasRevisionsByCanvasID(ctx, canvasID)
	if err != nil {
		return nil, err
	}
	blockRows, err := r.queries.ListCanvasRevisionBlocksByCanvasID(ctx, canvasID)
	if err != nil {
		return nil, err
	}
	contents := map[string]map[string]string{}
	for _, block := range blockRows {
		if contents[block.RevisionID] == nil {
			contents[block.RevisionID] = map[string]string{}
		}
		contents[block.RevisionID][block.BlockTypeKey] = block.Content
	}

	revisions := make([]canvas.Revision, 0, len(rows))
	for _, row := range rows {
		revision, err := row2revision(db.GetCanvasRevisionRow(row), contents[row.ID])
		if err != nil {
			return nil, err
		}
		revisions = append(revisions, revision)
	}
	return revisions, nil
}

func (r *revisionRepository) Save(ctx context.Context, revision canvas.Revision) error {
	params := db.CreateCanvasRevisionParams{
		ID:       revision.ID,
		CanvasID: revision.CanvasID,
		Title:    revision.Title,
		Frame:    string(revision.Frame),
	}
	if revision.RestoredFrom != nil {
		params.RestoredFromID = &revision.RestoredFrom.ID
	}
	if _, err := r.queries.CreateCanvasRevision(ctx, params); err != nil {
		return err
	}
	for key, content := range blockContents(revision.Blocks) {
		if _, err := r.queries.CreateCanvasRevisionBlock(ctx, db.CreateCanvasRevisionBlockParams{RevisionID: revision.ID, BlockTypeKey: key, Content: content}); err != nil {
			return err
		}
	}
	return nil
}

func row2revision(row db.GetCanvasRevisionRow, contents map[string]string) (canvas.Revision, error) {
	blocks, err := blocksFrom(contents)
	if err != nil {
		return canvas.Revision{}, err
	}
	revision := canvas.Revision{
		ID:        row.ID,
		CanvasID:  row.CanvasID,
		Blocks:    blocks,
		Title:     row.Title,
		Frame:     canvas.Frame(row.Frame),
		CreatedAt: row.CreatedAt,
	}
	if row.RestoredFromID != nil && row.RestoredFromCreatedAt != nil {
		revision.RestoredFrom = &canvas.RevisionOrigin{ID: *row.RestoredFromID, CreatedAt: *row.RestoredFromCreatedAt}
	}
	return revision, nil
}
