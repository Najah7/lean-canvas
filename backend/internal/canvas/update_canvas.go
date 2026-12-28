package canvas

import "context"

type UpdateCanvasUseCase struct {
	store       Store
	idGenerator IDGenerator
}

func NewUpdateCanvasUseCase(store Store, idGenerator IDGenerator) *UpdateCanvasUseCase {
	return &UpdateCanvasUseCase{store: store, idGenerator: idGenerator}
}

func (uc *UpdateCanvasUseCase) Execute(ctx context.Context, userID, canvasID, title, frame string, blocks Blocks) (updated Canvas, err error) {
	canvas, err := NewCanvas(canvasID, userID, title, frame, blocks)
	if err != nil {
		return Canvas{}, err
	}

	err = uc.store.WithinTx(ctx, func(tx Store) error {
		current, err := findOwnedCanvas(ctx, tx, userID, canvasID)
		if err != nil {
			return err
		}
		updated, err = tx.Canvases().Replace(ctx, canvasID, canvas)
		if err != nil {
			return err
		}
		// Only blocks are versioned, so a new title or frame alone would repeat the latest revision.
		if current.Blocks == updated.Blocks {
			return nil
		}
		return tx.Revisions().Save(ctx, NewRevision(uc.idGenerator.NewID(), updated))
	})
	if err != nil {
		return Canvas{}, err
	}

	return updated, nil
}
