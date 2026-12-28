package canvas

import "context"

type GetRevisionUseCase struct {
	store Store
}

func NewGetRevisionUseCase(store Store) *GetRevisionUseCase {
	return &GetRevisionUseCase{store: store}
}

// The canvas is returned too, because the title and frame are not versioned.
func (uc *GetRevisionUseCase) Execute(ctx context.Context, userID, canvasID, revisionID string) (Canvas, Revision, error) {
	canvas, err := uc.store.Canvases().FindByID(ctx, canvasID, userID)
	if err != nil {
		return Canvas{}, Revision{}, err
	}
	revision, err := uc.store.Revisions().FindByID(ctx, revisionID)
	if err != nil {
		return Canvas{}, Revision{}, err
	}
	if revision.CanvasID != canvas.ID {
		return Canvas{}, Revision{}, ErrRevisionNotFound
	}
	return canvas, revision, nil
}
