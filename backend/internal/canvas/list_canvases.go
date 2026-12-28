package canvas

import "context"

type ListCanvasesUseCase struct {
	store Store
}

func NewListCanvasesUseCase(store Store) *ListCanvasesUseCase {
	return &ListCanvasesUseCase{store: store}
}

func (uc *ListCanvasesUseCase) Execute(ctx context.Context, userID string) ([]CanvasSummary, error) {
	return uc.store.Canvases().FindByOwnerID(ctx, userID)
}
