package canvas

import "context"

type GetSharedCanvasUseCase struct {
	store Store
}

func NewGetSharedCanvasUseCase(store Store) *GetSharedCanvasUseCase {
	return &GetSharedCanvasUseCase{store: store}
}

func (uc *GetSharedCanvasUseCase) Execute(ctx context.Context, token string) (Canvas, error) {
	if token == "" {
		return Canvas{}, ErrCanvasNotFound
	}
	return uc.store.Canvases().FindByShareToken(ctx, token)
}
