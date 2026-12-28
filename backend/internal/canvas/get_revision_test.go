package canvas

import (
	"context"
	"errors"
	"testing"
)

func TestGetRevision(t *testing.T) {
	type revisionInput struct{ userID, revisionID string }
	tests := []struct {
		name      string
		input     revisionInput
		outputErr error
	}{
		{name: "revision of the canvas", input: revisionInput{userID: "user-id", revisionID: "revision-id"}},
		{name: "revision of another canvas", input: revisionInput{userID: "user-id", revisionID: "other-revision"}, outputErr: ErrRevisionNotFound},
		{name: "unknown revision", input: revisionInput{userID: "user-id", revisionID: "unknown"}, outputErr: ErrRevisionNotFound},
		{name: "someone else's canvas", input: revisionInput{userID: "other-id", revisionID: "revision-id"}, outputErr: ErrCanvasNotFound},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := &fakeStore{
				canvases:  fakeCanvasRepository{canvases: map[string]Canvas{"canvas-id": {ID: "canvas-id", OwnerID: "user-id"}}},
				revisions: fakeRevisionRepository{revisions: []Revision{{ID: "revision-id", CanvasID: "canvas-id"}, {ID: "other-revision", CanvasID: "other-canvas"}}},
			}
			sut := NewGetRevisionUseCase(store)

			// Act
			_, _, err := sut.Execute(context.Background(), tt.input.userID, "canvas-id", tt.input.revisionID)

			// Assert
			if !errors.Is(err, tt.outputErr) {
				t.Errorf("got %v, want %v", err, tt.outputErr)
			}
		})
	}
}
