package canvas

import "context"

type UnshareCanvasUseCase struct {
	store Store
}

func NewUnshareCanvasUseCase(store Store) *UnshareCanvasUseCase {
	return &UnshareCanvasUseCase{store: store}
}

func (uc *UnshareCanvasUseCase) Execute(ctx context.Context, userID, canvasID string) error {
	if _, err := uc.store.Canvases().FindByID(ctx, canvasID, userID); err != nil {
		return err
	}
	return uc.store.Canvases().DeleteShareToken(ctx, canvasID)
}
