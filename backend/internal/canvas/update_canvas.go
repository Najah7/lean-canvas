package canvas

import "context"

type UpdateCanvasUseCase struct {
	store       Store
	idGenerator IDGenerator
}

func NewUpdateCanvasUseCase(store Store, idGenerator IDGenerator) *UpdateCanvasUseCase {
	return &UpdateCanvasUseCase{store: store, idGenerator: idGenerator}
}

func (uc *UpdateCanvasUseCase) Execute(ctx context.Context, userID, canvasID string, patch CanvasPatch) (updated Canvas, err error) {
	err = uc.store.WithinTx(ctx, func(tx Store) error {
		// Locked before reading, so that a concurrent update is not undone by the values read here.
		if err := tx.Canvases().Lock(ctx, canvasID); err != nil {
			return err
		}
		current, err := tx.Canvases().FindByID(ctx, canvasID, userID)
		if err != nil {
			return err
		}
		patched, err := current.Patch(patch)
		if err != nil {
			return err
		}
		updated, err = tx.Canvases().Replace(ctx, canvasID, patched)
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
