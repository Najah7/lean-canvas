package canvas

import "context"

type RevertCanvasUseCase struct {
	store       Store
	idGenerator IDGenerator
}

func NewRevertCanvasUseCase(store Store, idGenerator IDGenerator) *RevertCanvasUseCase {
	return &RevertCanvasUseCase{store: store, idGenerator: idGenerator}
}

// No revision is changed or deleted: what the canvas becomes is added as a new one.
func (uc *RevertCanvasUseCase) Execute(ctx context.Context, userID, canvasID, revisionID string) error {
	return uc.store.WithinTx(ctx, func(tx Store) error {
		// Locked before reading, so that a concurrent update is not lost without being kept as a revision.
		if err := tx.Canvases().Lock(ctx, canvasID); err != nil {
			return err
		}
		current, err := tx.Canvases().FindByID(ctx, canvasID, userID)
		if err != nil {
			return err
		}
		source, err := tx.Revisions().FindByID(ctx, revisionID)
		if err != nil {
			return err
		}
		if source.CanvasID != canvasID {
			return ErrRevisionNotFound
		}
		revisions, err := tx.Revisions().FindByCanvasID(ctx, canvasID)
		if err != nil {
			return err
		}
		// A title or frame changed alone made no revision, and would be lost.
		if len(revisions) == 0 || !revisions[0].Matches(current) {
			if err := tx.Revisions().Save(ctx, NewRevision(uc.idGenerator.NewID(), current)); err != nil {
				return err
			}
		}
		reverted, err := tx.Canvases().Replace(ctx, canvasID, current.RevertTo(source))
		if err != nil {
			return err
		}
		revision := NewRevision(uc.idGenerator.NewID(), reverted)
		revision.RestoredFrom = &RevisionOrigin{ID: source.ID, CreatedAt: source.CreatedAt}
		return tx.Revisions().Save(ctx, revision)
	})
}
