package canvas

import "context"

type ShareCanvasUseCase struct {
	store Store
}

func NewShareCanvasUseCase(store Store) *ShareCanvasUseCase {
	return &ShareCanvasUseCase{store: store}
}

// A canvas that is already shared keeps its token, so that links handed out stay valid.
func (uc *ShareCanvasUseCase) Execute(ctx context.Context, userID, canvasID string) (shared Canvas, err error) {
	err = uc.store.WithinTx(ctx, func(tx Store) error {
		// Two requests at once would otherwise issue two tokens, and one link would be dead.
		if err := tx.Canvases().Lock(ctx, canvasID); err != nil {
			return err
		}
		shared, err = tx.Canvases().FindByID(ctx, canvasID, userID)
		if err != nil || shared.ShareToken != "" {
			return err
		}
		shared.ShareToken = newShareToken()
		return tx.Canvases().SaveShareToken(ctx, canvasID, shared.ShareToken)
	})
	if err != nil {
		return Canvas{}, err
	}

	return shared, nil
}
