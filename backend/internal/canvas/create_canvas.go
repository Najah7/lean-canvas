package canvas

import "context"

type CreateCanvasUseCase struct {
	store       Store
	idGenerator IDGenerator
}

func NewCreateCanvasUseCase(store Store, idGenerator IDGenerator) *CreateCanvasUseCase {
	return &CreateCanvasUseCase{store: store, idGenerator: idGenerator}
}

func (uc *CreateCanvasUseCase) Execute(ctx context.Context, userID, title, kind, frame string, blocks Blocks) (created Canvas, err error) {
	canvas, err := NewCanvas(uc.idGenerator.NewID(), userID, title, kind, frame, blocks)
	if err != nil {
		return Canvas{}, err
	}

	err = uc.store.WithinTx(ctx, func(tx Store) error {
		created, err = tx.Canvases().Save(ctx, canvas)
		if err != nil {
			return err
		}
		return tx.Revisions().Save(ctx, NewRevision(uc.idGenerator.NewID(), created))
	})
	if err != nil {
		return Canvas{}, err
	}

	return created, nil
}
