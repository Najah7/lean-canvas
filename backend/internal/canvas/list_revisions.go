package canvas

import "context"

type ListRevisionsUseCase struct {
	store Store
}

func NewListRevisionsUseCase(store Store) *ListRevisionsUseCase {
	return &ListRevisionsUseCase{store: store}
}

func (uc *ListRevisionsUseCase) Execute(ctx context.Context, userID, canvasID string) ([]RevisionSummary, error) {
	if _, err := findOwnedCanvas(ctx, uc.store, userID, canvasID); err != nil {
		return nil, err
	}
	return uc.store.Revisions().FindByCanvasID(ctx, canvasID)
}
