package canvas

import "context"

type GetCanvasUseCase struct {
	store Store
}

func NewGetCanvasUseCase(store Store) *GetCanvasUseCase {
	return &GetCanvasUseCase{store: store}
}

func (uc *GetCanvasUseCase) Execute(ctx context.Context, userID, canvasID string) (Canvas, error) {
	return uc.store.Canvases().FindByID(ctx, canvasID, userID)
}
