package canvas

import "context"

type GetRevisionUseCase struct {
	store Store
}

func NewGetRevisionUseCase(store Store) *GetRevisionUseCase {
	return &GetRevisionUseCase{store: store}
}

func (uc *GetRevisionUseCase) Execute(ctx context.Context, userID, canvasID, revisionID string) (Revision, error) {
	canvas, err := uc.store.Canvases().FindByID(ctx, canvasID, userID)
	if err != nil {
		return Revision{}, err
	}
	revision, err := uc.store.Revisions().FindByID(ctx, revisionID)
	if err != nil {
		return Revision{}, err
	}
	if revision.CanvasID != canvas.ID {
		return Revision{}, ErrRevisionNotFound
	}
	return revision, nil
}
