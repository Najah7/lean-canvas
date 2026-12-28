package postgres

import (
	"context"
	"errors"
	"fmt"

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

	blocks := canvas.Blocks{}
	fields := blockFields(&blocks)
	for _, block := range blockRows {
		field, ok := fields[block.BlockTypeKey]
		if !ok {
			return canvas.Canvas{}, fmt.Errorf("unknown block type %q", block.BlockTypeKey)
		}
		*field = block.Content
	}
	return row2canvas(row, blocks), nil
}

func (r *canvasRepository) FindByUserID(ctx context.Context, userID string) ([]canvas.CanvasSummary, error) {
	rows, err := r.queries.ListCanvasesByUserID(ctx, userID)
	if err != nil {
		return nil, err
	}

	summaries := make([]canvas.CanvasSummary, 0, len(rows))
	for _, row := range rows {
		summaries = append(summaries, canvas.CanvasSummary{
			ID:        row.ID,
			Title:     row.Title,
			Frame:     row.Frame,
			CreatedAt: row.CreatedAt,
			UpdatedAt: row.UpdatedAt,
		})
	}
	return summaries, nil
}

func (r *canvasRepository) Save(ctx context.Context, newCanvas canvas.Canvas) (canvas.Canvas, error) {
	row, err := r.queries.CreateCanvas(ctx, db.CreateCanvasParams{
		ID:     newCanvas.ID,
		UserID: newCanvas.UserID,
		Title:  newCanvas.Title,
		Frame:  string(newCanvas.Frame),
	})
	if err != nil {
		return canvas.Canvas{}, err
	}
	for key, content := range blockContents(newCanvas.Blocks) {
		if _, err := r.queries.CreateCanvasBlock(ctx, db.CreateCanvasBlockParams{CanvasID: row.ID, BlockTypeKey: key, Content: content}); err != nil {
			return canvas.Canvas{}, err
		}
	}
	return row2canvas(row, newCanvas.Blocks), nil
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
	return row2canvas(row, newCanvas.Blocks), nil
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
	_, err := r.queries.DeleteCanvas(ctx, canvasID)
	if errors.Is(err, pgx.ErrNoRows) {
		return canvas.ErrCanvasNotFound
	}
	return err
}

func row2canvas(row db.Canvas, blocks canvas.Blocks) canvas.Canvas {
	return canvas.Canvas{
		ID:        row.ID,
		UserID:    row.UserID,
		Title:     row.Title,
		Frame:     canvas.Frame(row.Frame),
		Blocks:    blocks,
		CreatedAt: row.CreatedAt,
		UpdatedAt: row.UpdatedAt,
	}
}
