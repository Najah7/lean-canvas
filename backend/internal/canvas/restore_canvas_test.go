package canvas

import (
	"context"
	"errors"
	"testing"
)

func TestRestoreCanvas(t *testing.T) {
	tests := []struct {
		name      string
		input     string
		outputErr error
	}{
		{name: "own canvas", input: "user-id"},
		{name: "someone else's canvas", input: "other-id", outputErr: ErrCanvasNotFound},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := &fakeStore{canvases: fakeCanvasRepository{deleted: map[string]Canvas{"canvas-id": {ID: "canvas-id", OwnerID: "user-id"}}}}
			sut := NewRestoreCanvasUseCase(store)

			// Act
			err := sut.Execute(context.Background(), tt.input, "canvas-id")

			// Assert
			if !errors.Is(err, tt.outputErr) {
				t.Errorf("got %v, want %v", err, tt.outputErr)
			}
			if _, restored := store.canvases.canvases["canvas-id"]; restored != (tt.outputErr == nil) {
				t.Errorf("left %+v", store.canvases)
			}
		})
	}
}
