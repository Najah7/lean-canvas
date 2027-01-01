package canvas

import (
	"context"
	"errors"
	"reflect"
	"testing"
)

func TestCreateCanvas(t *testing.T) {
	failure := errors.New("failure")
	tests := []struct {
		name            string
		input           Blocks
		store           fakeStore
		outputErr       error
		outputCanvases  int
		outputRevisions []Revision
	}{
		{
			name:            "canvas and first revision",
			input:           Blocks{Problem: "p"},
			outputCanvases:  1,
			outputRevisions: []Revision{{ID: "id-2", CanvasID: "id-1", Blocks: Blocks{Problem: "p"}, Title: "title", Frame: FrameOak}},
		},
		{
			name:            "revision cannot be saved",
			input:           Blocks{Problem: "p"},
			store:           fakeStore{revisions: fakeRevisionRepository{writeErr: failure}},
			outputErr:       failure,
			outputCanvases:  0,
			outputRevisions: nil,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := tt.store
			sut := NewCreateCanvasUseCase(&store, &fakeIDGenerator{})

			// Act
			_, err := sut.Execute(context.Background(), "user-id", "title", "lean", "oak", tt.input)

			// Assert
			if !errors.Is(err, tt.outputErr) {
				t.Errorf("got %v, want %v", err, tt.outputErr)
			}
			if len(store.canvases.canvases) != tt.outputCanvases || !reflect.DeepEqual(store.revisions.revisions, tt.outputRevisions) {
				t.Errorf("left canvases %+v and revisions %+v", store.canvases.canvases, store.revisions.revisions)
			}
		})
	}
}
