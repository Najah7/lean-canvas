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
		if _, err := tx.Canvases().FindDeletedByID(ctx, canvasID, userID); err != nil {
			return err
		}
		return tx.Canvases().Restore(ctx, canvasID)
	})
}
