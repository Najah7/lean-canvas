package canvas

import (
	"context"
	"slices"
)

type fakeRevisionRepository struct {
	revisions []Revision
	writeErr  error
}

func (r *fakeRevisionRepository) FindByID(_ context.Context, revisionID string) (Revision, error) {
	i := slices.IndexFunc(r.revisions, func(revision Revision) bool { return revision.ID == revisionID })
	if i < 0 {
		return Revision{}, ErrRevisionNotFound
	}
	return r.revisions[i], nil
}

// The fake keeps the oldest first, as they were saved.
func (r *fakeRevisionRepository) FindByCanvasID(_ context.Context, canvasID string) ([]Revision, error) {
	found := []Revision{}
	for _, revision := range slices.Backward(r.revisions) {
		if revision.CanvasID == canvasID {
			found = append(found, revision)
		}
	}
	return found, nil
}

func (r *fakeRevisionRepository) Save(_ context.Context, revision Revision) error {
	if r.writeErr != nil {
		return r.writeErr
	}
	r.revisions = append(r.revisions, revision)
	return nil
}
