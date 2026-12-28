package canvas

import "context"

type ListCanvasesUseCase struct {
	store Store
}

func NewListCanvasesUseCase(store Store) *ListCanvasesUseCase {
	return &ListCanvasesUseCase{store: store}
}

func (uc *ListCanvasesUseCase) Execute(ctx context.Context, userID string, query ListQuery) (CanvasPage, error) {
	probe := query
	probe.Limit++
	summaries, err := uc.store.Canvases().FindByOwnerID(ctx, userID, probe)
	if err != nil {
		return CanvasPage{}, err
	}
	return newCanvasPage(summaries, query), nil
}
