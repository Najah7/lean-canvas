package canvas

import (
	"context"
	"slices"
	"strings"
	"time"
)

var fakeOpenedAt = time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC)

type fakeCanvasRepository struct {
	canvases map[string]Canvas
	deleted  map[string]Canvas
}

func (r *fakeCanvasRepository) FindByID(_ context.Context, canvasID, ownerID string) (Canvas, error) {
	canvas, ok := r.canvases[canvasID]
	if !ok || canvas.OwnerID != ownerID {
		return Canvas{}, ErrCanvasNotFound
	}
	return canvas, nil
}

func (r *fakeCanvasRepository) FindByOwnerID(_ context.Context, userID string, query ListQuery) ([]CanvasSummary, error) {
	summaries := []CanvasSummary{}
	for _, c := range r.canvases {
		if c.OwnerID == userID {
			summaries = append(summaries, CanvasSummary{ID: c.ID, Title: c.Title, Frame: string(c.Frame)})
		}
	}
	// Enough to tell the pages apart. The real orders are tested against the database.
	slices.SortFunc(summaries, func(a, b CanvasSummary) int { return strings.Compare(b.ID, a.ID) })
	return summaries[:min(len(summaries), query.Limit)], nil
}

func (r *fakeCanvasRepository) Save(_ context.Context, canvas Canvas) (Canvas, error) {
	if r.canvases == nil {
		r.canvases = map[string]Canvas{}
	}
	r.canvases[canvas.ID] = canvas
	return canvas, nil
}

func (r *fakeCanvasRepository) Lock(_ context.Context, canvasID string) error {
	if _, ok := r.canvases[canvasID]; !ok {
		return ErrCanvasNotFound
	}
	return nil
}

func (r *fakeCanvasRepository) Replace(_ context.Context, canvasID string, canvas Canvas) (Canvas, error) {
	if _, ok := r.canvases[canvasID]; !ok {
		return Canvas{}, ErrCanvasNotFound
	}
	r.canvases[canvasID] = canvas
	return canvas, nil
}

func (r *fakeCanvasRepository) Delete(_ context.Context, canvasID string) error {
	canvas, ok := r.canvases[canvasID]
	if !ok {
		return ErrCanvasNotFound
	}
	if r.deleted == nil {
		r.deleted = map[string]Canvas{}
	}
	r.deleted[canvasID] = canvas
	delete(r.canvases, canvasID)
	return nil
}

func (r *fakeCanvasRepository) FindDeletedByID(_ context.Context, canvasID, ownerID string) (Canvas, error) {
	canvas, ok := r.deleted[canvasID]
	if !ok || canvas.OwnerID != ownerID {
		return Canvas{}, ErrCanvasNotFound
	}
	return canvas, nil
}

func (r *fakeCanvasRepository) FindByShareToken(_ context.Context, token string) (Canvas, error) {
	for _, canvas := range r.canvases {
		if canvas.ShareToken == token {
			return canvas, nil
		}
	}
	return Canvas{}, ErrCanvasNotFound
}

func (r *fakeCanvasRepository) SaveShareToken(_ context.Context, canvasID, token string) error {
	canvas, ok := r.canvases[canvasID]
	if !ok {
		return ErrCanvasNotFound
	}
	canvas.ShareToken = token
	r.canvases[canvasID] = canvas
	return nil
}

func (r *fakeCanvasRepository) DeleteShareToken(ctx context.Context, canvasID string) error {
	return r.SaveShareToken(ctx, canvasID, "")
}

func (r *fakeCanvasRepository) Restore(_ context.Context, canvasID string) error {
	canvas, ok := r.deleted[canvasID]
	if !ok {
		return ErrCanvasNotFound
	}
	if r.canvases == nil {
		r.canvases = map[string]Canvas{}
	}
	r.canvases[canvasID] = canvas
	delete(r.deleted, canvasID)
	return nil
}

func (r *fakeCanvasRepository) MarkOpened(_ context.Context, canvasID string) (Canvas, error) {
	canvas, ok := r.canvases[canvasID]
	if !ok {
		return Canvas{}, ErrCanvasNotFound
	}
	canvas.LastOpenedAt = fakeOpenedAt
	r.canvases[canvasID] = canvas
	return canvas, nil
}
