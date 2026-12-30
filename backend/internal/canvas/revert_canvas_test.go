package canvas

import (
	"context"
	"errors"
	"reflect"
	"testing"
)

func TestRevertCanvas(t *testing.T) {
	type revertInput struct {
		userID      string
		revisionIDs []string
		title       string
	}
	failure := errors.New("failure")
	tests := []struct {
		name            string
		input           revertInput
		writeErr        error
		outputErr       error
		outputTitle     string
		outputProblem   string
		outputRevisions []string
	}{
		{
			name:            "written back and added as the newest",
			input:           revertInput{userID: "user-id", revisionIDs: []string{"old-revision"}, title: "new title"},
			outputTitle:     "old title",
			outputProblem:   "old",
			outputRevisions: []string{"old-revision", "new-revision", "id-1"},
		},
		{
			name:            "content that no revision holds is kept first",
			input:           revertInput{userID: "user-id", revisionIDs: []string{"old-revision"}, title: "unsaved title"},
			outputTitle:     "old title",
			outputProblem:   "old",
			outputRevisions: []string{"old-revision", "new-revision", "id-1", "id-2"},
		},
		{
			name:            "twice in a row",
			input:           revertInput{userID: "user-id", revisionIDs: []string{"old-revision", "new-revision"}, title: "new title"},
			outputTitle:     "new title",
			outputProblem:   "new",
			outputRevisions: []string{"old-revision", "new-revision", "id-1", "id-2"},
		},
		{
			name:            "revision of another canvas",
			input:           revertInput{userID: "user-id", revisionIDs: []string{"other-revision"}, title: "new title"},
			outputErr:       ErrRevisionNotFound,
			outputTitle:     "new title",
			outputProblem:   "new",
			outputRevisions: []string{"old-revision", "new-revision"},
		},
		{
			name:            "someone else's canvas",
			input:           revertInput{userID: "other-id", revisionIDs: []string{"old-revision"}, title: "new title"},
			outputErr:       ErrCanvasNotFound,
			outputTitle:     "new title",
			outputProblem:   "new",
			outputRevisions: []string{"old-revision", "new-revision"},
		},
		{
			name:            "revision cannot be saved",
			input:           revertInput{userID: "user-id", revisionIDs: []string{"old-revision"}, title: "new title"},
			writeErr:        failure,
			outputErr:       failure,
			outputTitle:     "new title",
			outputProblem:   "new",
			outputRevisions: []string{"old-revision", "new-revision"},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := &fakeStore{
				canvases: fakeCanvasRepository{canvases: map[string]Canvas{"canvas-id": {ID: "canvas-id", OwnerID: "user-id", Title: tt.input.title, Frame: FrameOak, Blocks: Blocks{Problem: "new"}}}},
				revisions: fakeRevisionRepository{writeErr: tt.writeErr, revisions: []Revision{
					{ID: "old-revision", CanvasID: "canvas-id", Title: "old title", Frame: FrameOak, Blocks: Blocks{Problem: "old"}},
					{ID: "new-revision", CanvasID: "canvas-id", Title: "new title", Frame: FrameOak, Blocks: Blocks{Problem: "new"}},
					{ID: "other-revision", CanvasID: "other-canvas"},
				}},
			}
			sut := NewRevertCanvasUseCase(store, &fakeIDGenerator{})

			// Act
			var err error
			for _, revisionID := range tt.input.revisionIDs {
				err = errors.Join(err, sut.Execute(context.Background(), tt.input.userID, "canvas-id", revisionID))
			}

			// Assert
			if !errors.Is(err, tt.outputErr) {
				t.Errorf("got %v, want %v", err, tt.outputErr)
			}
			got := store.canvases.canvases["canvas-id"]
			if got.Title != tt.outputTitle || got.Blocks.Problem != tt.outputProblem || got.Frame != FrameOak {
				t.Errorf("left %+v", got)
			}
			ids := []string{}
			for _, revision := range store.revisions.revisions {
				if revision.CanvasID == "canvas-id" {
					ids = append(ids, revision.ID)
				}
			}
			if !reflect.DeepEqual(ids, tt.outputRevisions) {
				t.Errorf("left revisions %v, want %v", ids, tt.outputRevisions)
			}
		})
	}
}
