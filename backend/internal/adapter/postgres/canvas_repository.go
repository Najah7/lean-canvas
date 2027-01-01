package postgres

import (
	"context"
	"errors"
	"strings"

	db "github.com/Najah7/lean-canvas/backend/db/sqlc"
	"github.com/Najah7/lean-canvas/backend/internal/canvas"
	"github.com/jackc/pgx/v5"
)

type canvasRepository struct {
	queries *db.Queries
}

func (r *canvasRepository) FindByID(ctx context.Context, canvasID, ownerID string) (canvas.Canvas, error) {
	row, err := r.queries.GetCanvas(ctx, db.GetCanvasParams{ID: canvasID, OwnerID: ownerID})
	if errors.Is(err, pgx.ErrNoRows) {
		return canvas.Canvas{}, canvas.ErrCanvasNotFound
	}
	if err != nil {
		return canvas.Canvas{}, err
	}
	return r.withBlocks(ctx, row)
}

func (r *canvasRepository) withBlocks(ctx context.Context, row db.GetCanvasRow) (canvas.Canvas, error) {
	blockRows, err := r.queries.ListCanvasBlocksByCanvasID(ctx, row.ID)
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

func (r *canvasRepository) FindByOwnerID(ctx context.Context, userID string, query canvas.ListQuery) ([]canvas.CanvasSummary, error) {
	rows, err := r.listRows(ctx, userID, query)
	if err != nil {
		return nil, err
	}

	ids := make([]string, 0, len(rows))
	for _, row := range rows {
		ids = append(ids, row.ID)
	}
	blockRows, err := r.queries.ListCanvasBlocksByCanvasIDs(ctx, ids)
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
			Kind:         row.Kind,
			Frame:        row.Frame,
			Blocks:       blocks,
			CreatedAt:    row.CreatedAt,
			UpdatedAt:    row.UpdatedAt,
			LastOpenedAt: row.LastOpenedAt,
		})
	}
	return summaries, nil
}

// Without this, % and _ typed by the user would match anything.
var likeEscaper = strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`)

func (r *canvasRepository) listRows(ctx context.Context, userID string, query canvas.ListQuery) ([]db.GetCanvasRow, error) {
	pattern := "%" + likeEscaper.Replace(query.Search) + "%"
	cursor := query.Cursor

	if query.Sort == canvas.SortName {
		params := db.ListCanvasesByTitleParams{OwnerID: userID, TitlePattern: pattern, PageSize: int32(query.Limit)}
		if cursor != nil {
			params.CursorTitle, params.CursorID = &cursor.Title, &cursor.ID
		}
		found, err := r.queries.ListCanvasesByTitle(ctx, params)
		rows := make([]db.GetCanvasRow, 0, len(found))
		for _, row := range found {
			rows = append(rows, db.GetCanvasRow(row))
		}
		return rows, err
	}

	params := db.ListCanvasesByLastOpenedParams{OwnerID: userID, TitlePattern: pattern, PageSize: int32(query.Limit)}
	if cursor != nil {
		params.CursorLastOpenedAt, params.CursorID = &cursor.LastOpenedAt, &cursor.ID
	}
	found, err := r.queries.ListCanvasesByLastOpened(ctx, params)
	rows := make([]db.GetCanvasRow, 0, len(found))
	for _, row := range found {
		rows = append(rows, db.GetCanvasRow(row))
	}
	return rows, err
}

func (r *canvasRepository) Save(ctx context.Context, newCanvas canvas.Canvas) (canvas.Canvas, error) {
	row, err := r.queries.CreateCanvas(ctx, db.CreateCanvasParams{
		ID:      newCanvas.ID,
		OwnerID: newCanvas.OwnerID,
		Title:   newCanvas.Title,
		Kind:    string(newCanvas.Kind),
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

// The blocks are left out, because only the existence of a deleted canvas is needed.
func (r *canvasRepository) FindDeletedByID(ctx context.Context, canvasID, ownerID string) (canvas.Canvas, error) {
	row, err := r.queries.GetDeletedCanvas(ctx, db.GetDeletedCanvasParams{ID: canvasID, OwnerID: ownerID})
	if errors.Is(err, pgx.ErrNoRows) {
		return canvas.Canvas{}, canvas.ErrCanvasNotFound
	}
	if err != nil {
		return canvas.Canvas{}, err
	}
	return row2canvas(db.GetCanvasRow(row), canvas.Blocks{}), nil
}

func (r *canvasRepository) FindByShareToken(ctx context.Context, token string) (canvas.Canvas, error) {
	row, err := r.queries.GetCanvasByShareToken(ctx, token)
	if errors.Is(err, pgx.ErrNoRows) {
		return canvas.Canvas{}, canvas.ErrCanvasNotFound
	}
	if err != nil {
		return canvas.Canvas{}, err
	}
	return r.withBlocks(ctx, db.GetCanvasRow(row))
}

func (r *canvasRepository) SaveShareToken(ctx context.Context, canvasID, token string) error {
	return r.updateShareToken(ctx, canvasID, &token)
}

func (r *canvasRepository) DeleteShareToken(ctx context.Context, canvasID string) error {
	return r.updateShareToken(ctx, canvasID, nil)
}

func (r *canvasRepository) updateShareToken(ctx context.Context, canvasID string, token *string) error {
	_, err := r.queries.UpdateCanvasShareToken(ctx, db.UpdateCanvasShareTokenParams{ID: canvasID, ShareToken: token})
	if errors.Is(err, pgx.ErrNoRows) {
		return canvas.ErrCanvasNotFound
	}
	return err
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
	var shareToken string
	if row.ShareToken != nil {
		shareToken = *row.ShareToken
	}
	return canvas.Canvas{
		ShareToken:   shareToken,
		ID:           row.ID,
		OwnerID:      row.OwnerID,
		Title:        row.Title,
		Kind:         canvas.Kind(row.Kind),
		Frame:        canvas.Frame(row.Frame),
		Blocks:       blocks,
		CreatedAt:    row.CreatedAt,
		UpdatedAt:    row.UpdatedAt,
		LastOpenedAt: row.LastOpenedAt,
	}
}
