package canvas

import (
	"context"
	"errors"
	"reflect"
	"testing"
)

func TestUpdateCanvas(t *testing.T) {
	type updateInput struct {
		userID         string
		title, problem *string
	}
	oldText, newText := "old", "new"
	failure := errors.New("failure")
	tests := []struct {
		name            string
		input           updateInput
		writeErr        error
		outputErr       error
		outputTitle     string
		outputRevisions []Revision
	}{
		{
			name:            "changed blocks make a revision",
			input:           updateInput{userID: "user-id", problem: &newText},
			outputTitle:     "old",
			outputRevisions: []Revision{{ID: "id-1", CanvasID: "canvas-id", Blocks: Blocks{Problem: "new"}, Title: "old", Frame: FrameOak}},
		},
		{
			name:        "same blocks make no revision",
			input:       updateInput{userID: "user-id", title: &newText, problem: &oldText},
			outputTitle: "new",
		},
		{
			name:        "someone else's canvas",
			input:       updateInput{userID: "other-id", title: &newText},
			outputErr:   ErrCanvasNotFound,
			outputTitle: "old",
		},
		{
			name:        "revision cannot be saved",
			input:       updateInput{userID: "user-id", title: &newText, problem: &newText},
			writeErr:    failure,
			outputErr:   failure,
			outputTitle: "old",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := &fakeStore{
				canvases:  fakeCanvasRepository{canvases: map[string]Canvas{"canvas-id": {ID: "canvas-id", OwnerID: "user-id", Title: "old", Frame: FrameOak, Blocks: Blocks{Problem: "old"}}}},
				revisions: fakeRevisionRepository{writeErr: tt.writeErr},
			}
			sut := NewUpdateCanvasUseCase(store, &fakeIDGenerator{})

			// Act
			patch := CanvasPatch{Title: tt.input.title, Blocks: BlocksPatch{Problem: tt.input.problem}}
			_, err := sut.Execute(context.Background(), tt.input.userID, "canvas-id", patch)

			// Assert
			if !errors.Is(err, tt.outputErr) {
				t.Errorf("got %v, want %v", err, tt.outputErr)
			}
			if got := store.canvases.canvases["canvas-id"].Title; got != tt.outputTitle {
				t.Errorf("left title %q, want %q", got, tt.outputTitle)
			}
			if !reflect.DeepEqual(store.revisions.revisions, tt.outputRevisions) {
				t.Errorf("left revisions %+v", store.revisions.revisions)
			}
		})
	}
}
