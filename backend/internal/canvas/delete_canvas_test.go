package canvas

import (
	"context"
	"errors"
	"testing"
)

func TestDeleteCanvas(t *testing.T) {
	tests := []struct {
		name      string
		input     string
		output    int
		outputErr error
	}{
		{name: "own canvas", input: "user-id", output: 1},
		{name: "someone else's canvas", input: "other-id", output: 2, outputErr: ErrCanvasNotFound},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := &fakeStore{canvases: fakeCanvasRepository{canvases: map[string]Canvas{"canvas-id": {ID: "canvas-id", OwnerID: "user-id"}, "other-canvas": {ID: "other-canvas", OwnerID: "user-id"}}}}
			sut := NewDeleteCanvasUseCase(store)

			// Act
			err := sut.Execute(context.Background(), tt.input, "canvas-id")

			// Assert
			if !errors.Is(err, tt.outputErr) || len(store.canvases.canvases) != tt.output {
				t.Errorf("got %v and canvases %+v", err, store.canvases.canvases)
			}
		})
	}
}
