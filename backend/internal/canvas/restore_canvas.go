package canvas

import "context"

type RestoreCanvasUseCase struct {
	store Store
}

func NewRestoreCanvasUseCase(store Store) *RestoreCanvasUseCase {
	return &RestoreCanvasUseCase{store: store}
}

func (uc *RestoreCanvasUseCase) Execute(ctx context.Context, userID, canvasID string) error {
	return uc.store.WithinTx(ctx, func(tx Store) error {
		canvas, err := tx.Canvases().FindDeletedByID(ctx, canvasID)
		if err != nil {
			return err
		}
		if canvas.OwnerID != userID {
			return ErrCanvasNotFound
		}
		return tx.Canvases().Restore(ctx, canvasID)
	})
}
