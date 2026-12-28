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

func (r *fakeRevisionRepository) FindByCanvasID(_ context.Context, canvasID string) ([]RevisionSummary, error) {
	summaries := []RevisionSummary{}
	for _, revision := range r.revisions {
		if revision.CanvasID == canvasID {
			summaries = append(summaries, RevisionSummary{ID: revision.ID})
		}
	}
	return summaries, nil
}

func (r *fakeRevisionRepository) Save(_ context.Context, revision Revision) error {
	if r.writeErr != nil {
		return r.writeErr
	}
	r.revisions = append(r.revisions, revision)
	return nil
}
