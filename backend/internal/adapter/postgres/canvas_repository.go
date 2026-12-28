package postgres

import (
	"context"
	"errors"

	db "github.com/Najah7/lean-canvas/backend/db/sqlc"
	"github.com/Najah7/lean-canvas/backend/internal/canvas"
	"github.com/jackc/pgx/v5"
)

type canvasRepository struct {
	queries *db.Queries
}

func (r *canvasRepository) FindByID(ctx context.Context, canvasID string) (canvas.Canvas, error) {
	row, err := r.queries.GetCanvas(ctx, canvasID)
	if errors.Is(err, pgx.ErrNoRows) {
		return canvas.Canvas{}, canvas.ErrCanvasNotFound
	}
	if err != nil {
		return canvas.Canvas{}, err
	}
	blockRows, err := r.queries.ListCanvasBlocksByCanvasID(ctx, canvasID)
	if err != nil {
		return canvas.Canvas{}, err
	}

	contents := map[string]string{}
	for _, block := range blockRows {
		contents[block.BlockTypeKey] = block.Content
	}
	blocks, err := blocksFrom(contents)
	if err != nil {
		return canvas.Canvas{}, err
	}
	return row2canvas(row, blocks), nil
}

func (r *canvasRepository) FindByOwnerID(ctx context.Context, userID string) ([]canvas.CanvasSummary, error) {
	rows, err := r.queries.ListCanvasesByOwnerID(ctx, userID)
	if err != nil {
		return nil, err
	}

	blockRows, err := r.queries.ListCanvasBlocksByOwnerID(ctx, userID)
	if err != nil {
		return nil, err
	}
	contents := map[string]map[string]string{}
	for _, block := range blockRows {
		if contents[block.CanvasID] == nil {
			contents[block.CanvasID] = map[string]string{}
		}
		contents[block.CanvasID][block.BlockTypeKey] = block.Content
	}

	summaries := make([]canvas.CanvasSummary, 0, len(rows))
	for _, row := range rows {
		blocks, err := blocksFrom(contents[row.ID])
		if err != nil {
			return nil, err
		}
		summaries = append(summaries, canvas.CanvasSummary{
			ID:           row.ID,
			Title:        row.Title,
			Frame:        row.Frame,
			Blocks:       blocks,
			CreatedAt:    row.CreatedAt,
			UpdatedAt:    row.UpdatedAt,
			LastOpenedAt: row.LastOpenedAt,
		})
	}
	return summaries, nil
}

func (r *canvasRepository) Save(ctx context.Context, newCanvas canvas.Canvas) (canvas.Canvas, error) {
	row, err := r.queries.CreateCanvas(ctx, db.CreateCanvasParams{
		ID:      newCanvas.ID,
		OwnerID: newCanvas.OwnerID,
		Title:   newCanvas.Title,
		Frame:   string(newCanvas.Frame),
	})
	if err != nil {
		return canvas.Canvas{}, err
	}
	for key, content := range blockContents(newCanvas.Blocks) {
		if _, err := r.queries.CreateCanvasBlock(ctx, db.CreateCanvasBlockParams{CanvasID: row.ID, BlockTypeKey: key, Content: content}); err != nil {
			return canvas.Canvas{}, err
		}
	}
	return row2canvas(db.GetCanvasRow(row), newCanvas.Blocks), nil
}

func (r *canvasRepository) Lock(ctx context.Context, canvasID string) error {
	_, err := r.queries.LockCanvas(ctx, canvasID)
	if errors.Is(err, pgx.ErrNoRows) {
		return canvas.ErrCanvasNotFound
	}
	return err
}

func (r *canvasRepository) Replace(ctx context.Context, canvasID string, newCanvas canvas.Canvas) (canvas.Canvas, error) {
	// The canvas is updated first, so that its row lock serializes concurrent replacements of the blocks.
	row, err := r.queries.UpdateCanvas(ctx, db.UpdateCanvasParams{ID: canvasID, Title: newCanvas.Title, Frame: string(newCanvas.Frame)})
	if errors.Is(err, pgx.ErrNoRows) {
		return canvas.Canvas{}, canvas.ErrCanvasNotFound
	}
	if err != nil {
		return canvas.Canvas{}, err
	}
	if err := r.replaceBlocks(ctx, canvasID, blockContents(newCanvas.Blocks)); err != nil {
		return canvas.Canvas{}, err
	}
	return row2canvas(db.GetCanvasRow(row), newCanvas.Blocks), nil
}

func (r *canvasRepository) replaceBlocks(ctx context.Context, canvasID string, blocks map[string]string) error {
	rows, err := r.queries.ListCanvasBlocksByCanvasID(ctx, canvasID)
	if err != nil {
		return err
	}

	stored := map[string]string{}
	for _, row := range rows {
		stored[row.BlockTypeKey] = row.Content
		if _, ok := blocks[row.BlockTypeKey]; !ok {
			if _, err := r.queries.DeleteCanvasBlock(ctx, db.DeleteCanvasBlockParams{CanvasID: canvasID, BlockTypeKey: row.BlockTypeKey}); err != nil {
				return err
			}
		}
	}

	for key, content := range blocks {
		current, ok := stored[key]
		switch {
		case !ok:
			_, err = r.queries.CreateCanvasBlock(ctx, db.CreateCanvasBlockParams{CanvasID: canvasID, BlockTypeKey: key, Content: content})
		case current != content:
			_, err = r.queries.UpdateCanvasBlock(ctx, db.UpdateCanvasBlockParams{CanvasID: canvasID, BlockTypeKey: key, Content: content})
		}
		if err != nil {
			return err
		}
	}
	return nil
}

func (r *canvasRepository) Delete(ctx context.Context, canvasID string) error {
	_, err := r.queries.SoftDeleteCanvas(ctx, canvasID)
	if errors.Is(err, pgx.ErrNoRows) {
		return canvas.ErrCanvasNotFound
	}
	return err
}

// The blocks are left out, because only the owner of a deleted canvas is needed.
func (r *canvasRepository) FindDeletedByID(ctx context.Context, canvasID string) (canvas.Canvas, error) {
	row, err := r.queries.GetDeletedCanvas(ctx, canvasID)
	if errors.Is(err, pgx.ErrNoRows) {
		return canvas.Canvas{}, canvas.ErrCanvasNotFound
	}
	if err != nil {
		return canvas.Canvas{}, err
	}
	return row2canvas(db.GetCanvasRow(row), canvas.Blocks{}), nil
}

func (r *canvasRepository) Restore(ctx context.Context, canvasID string) error {
	_, err := r.queries.RestoreCanvas(ctx, canvasID)
	if errors.Is(err, pgx.ErrNoRows) {
		return canvas.ErrCanvasNotFound
	}
	return err
}

func (r *canvasRepository) MarkOpened(ctx context.Context, canvasID string) (canvas.Canvas, error) {
	row, err := r.queries.MarkCanvasOpened(ctx, canvasID)
	if errors.Is(err, pgx.ErrNoRows) {
		return canvas.Canvas{}, canvas.ErrCanvasNotFound
	}
	if err != nil {
		return canvas.Canvas{}, err
	}
	return row2canvas(db.GetCanvasRow(row), canvas.Blocks{}), nil
}

func row2canvas(row db.GetCanvasRow, blocks canvas.Blocks) canvas.Canvas {
	return canvas.Canvas{
		ID:           row.ID,
		OwnerID:      row.OwnerID,
		Title:        row.Title,
		Frame:        canvas.Frame(row.Frame),
		Blocks:       blocks,
		CreatedAt:    row.CreatedAt,
		UpdatedAt:    row.UpdatedAt,
		LastOpenedAt: row.LastOpenedAt,
	}
}
