package canvas

import "context"

// Someone else's canvas is reported as not found, so that its existence is not disclosed.
func findOwnedCanvas(ctx context.Context, store Store, userID, canvasID string) (Canvas, error) {
	canvas, err := store.Canvases().FindByID(ctx, canvasID)
	if err != nil {
		return Canvas{}, err
	}
	if canvas.OwnerID != userID {
		return Canvas{}, ErrCanvasNotFound
	}
	return canvas, nil
}
