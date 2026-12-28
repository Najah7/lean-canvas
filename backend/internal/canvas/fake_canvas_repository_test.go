package canvas

import "context"

type fakeCanvasRepository struct {
	canvases map[string]Canvas
}

func (r *fakeCanvasRepository) FindByID(_ context.Context, canvasID string) (Canvas, error) {
	canvas, ok := r.canvases[canvasID]
	if !ok {
		return Canvas{}, ErrCanvasNotFound
	}
	return canvas, nil
}

func (r *fakeCanvasRepository) FindByUserID(_ context.Context, userID string) ([]CanvasSummary, error) {
	summaries := []CanvasSummary{}
	for _, c := range r.canvases {
		if c.UserID == userID {
			summaries = append(summaries, CanvasSummary{ID: c.ID, Title: c.Title, Frame: string(c.Frame)})
		}
	}
	return summaries, nil
}

func (r *fakeCanvasRepository) Save(_ context.Context, canvas Canvas) (Canvas, error) {
	if r.canvases == nil {
		r.canvases = map[string]Canvas{}
	}
	r.canvases[canvas.ID] = canvas
	return canvas, nil
}

func (r *fakeCanvasRepository) Replace(_ context.Context, canvasID string, canvas Canvas) (Canvas, error) {
	if _, ok := r.canvases[canvasID]; !ok {
		return Canvas{}, ErrCanvasNotFound
	}
	r.canvases[canvasID] = canvas
	return canvas, nil
}

func (r *fakeCanvasRepository) Delete(_ context.Context, canvasID string) error {
	if _, ok := r.canvases[canvasID]; !ok {
		return ErrCanvasNotFound
	}
	delete(r.canvases, canvasID)
	return nil
}
