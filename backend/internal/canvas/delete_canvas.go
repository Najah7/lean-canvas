package canvas

import "context"

type DeleteCanvasUseCase struct {
	store Store
}

func NewDeleteCanvasUseCase(store Store) *DeleteCanvasUseCase {
	return &DeleteCanvasUseCase{store: store}
}

func (uc *DeleteCanvasUseCase) Execute(ctx context.Context, userID, canvasID string) error {
	return uc.store.WithinTx(ctx, func(tx Store) error {
		if _, err := tx.Canvases().FindByID(ctx, canvasID, userID); err != nil {
			return err
		}
		return tx.Canvases().Delete(ctx, canvasID)
	})
}
