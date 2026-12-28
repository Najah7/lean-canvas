package canvas

import "context"

type OpenCanvasUseCase struct {
	store Store
}

func NewOpenCanvasUseCase(store Store) *OpenCanvasUseCase {
	return &OpenCanvasUseCase{store: store}
}

func (uc *OpenCanvasUseCase) Execute(ctx context.Context, userID, canvasID string) (opened Canvas, err error) {
	err = uc.store.WithinTx(ctx, func(tx Store) error {
		current, err := tx.Canvases().FindByID(ctx, canvasID, userID)
		if err != nil {
			return err
		}
		opened, err = tx.Canvases().MarkOpened(ctx, canvasID)
		opened.Blocks = current.Blocks
		return err
	})
	if err != nil {
		return Canvas{}, err
	}

	return opened, nil
}
