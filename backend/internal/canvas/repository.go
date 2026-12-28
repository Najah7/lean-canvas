package canvas

import "context"

type Store interface {
	Canvases() CanvasRepository
	Revisions() RevisionRepository
	// Only the Store passed to fn takes part in the transaction.
	WithinTx(ctx context.Context, fn func(Store) error) error
}

type CanvasRepository interface {
	FindByID(ctx context.Context, canvasID string) (Canvas, error)
	// Returns at most query.Limit canvases in the order of the query.
	FindByOwnerID(ctx context.Context, userID string, query ListQuery) ([]CanvasSummary, error)
	Save(ctx context.Context, canvas Canvas) (Canvas, error)
	// Keeps others from updating the canvas until the transaction ends.
	Lock(ctx context.Context, canvasID string) error
	Replace(ctx context.Context, canvasID string, newCanvas Canvas) (Canvas, error)
	Delete(ctx context.Context, canvasID string) error
	FindDeletedByID(ctx context.Context, canvasID string) (Canvas, error)
	Restore(ctx context.Context, canvasID string) error
	MarkOpened(ctx context.Context, canvasID string) (Canvas, error)
}

type RevisionRepository interface {
	FindByID(ctx context.Context, revisionID string) (Revision, error)
	FindByCanvasID(ctx context.Context, canvasID string) ([]RevisionSummary, error)
	Save(ctx context.Context, revision Revision) error
}

type IDGenerator interface {
	NewID() string
}
