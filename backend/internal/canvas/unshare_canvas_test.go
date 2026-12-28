package canvas

import (
	"context"
	"errors"
	"testing"
)

func TestUnshareCanvas(t *testing.T) {
	tests := []struct {
		name      string
		input     string
		output    string
		outputErr error
	}{
		{name: "own canvas", input: "user-id", output: ""},
		{name: "someone else's canvas", input: "other-id", output: "token", outputErr: ErrCanvasNotFound},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := &fakeStore{canvases: fakeCanvasRepository{canvases: map[string]Canvas{"canvas-id": {ID: "canvas-id", OwnerID: "user-id", ShareToken: "token"}}}}
			sut := NewUnshareCanvasUseCase(store)

			// Act
			err := sut.Execute(context.Background(), tt.input, "canvas-id")

			// Assert
			if !errors.Is(err, tt.outputErr) {
				t.Errorf("got %v, want %v", err, tt.outputErr)
			}
			if token := store.canvases.canvases["canvas-id"].ShareToken; token != tt.output {
				t.Errorf("left %q, want %q", token, tt.output)
			}
		})
	}
}
