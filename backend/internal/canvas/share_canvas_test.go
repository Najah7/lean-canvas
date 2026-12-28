package canvas

import (
	"context"
	"errors"
	"testing"
)

func TestShareCanvas(t *testing.T) {
	tests := []struct {
		name      string
		input     Canvas
		outputErr error
	}{
		{name: "not shared yet", input: Canvas{ID: "canvas-id", OwnerID: "user-id"}},
		{name: "already shared", input: Canvas{ID: "canvas-id", OwnerID: "user-id", ShareToken: "token"}},
		{name: "someone else's canvas", input: Canvas{ID: "canvas-id", OwnerID: "other-id"}, outputErr: ErrCanvasNotFound},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := &fakeStore{canvases: fakeCanvasRepository{canvases: map[string]Canvas{"canvas-id": tt.input}}}
			sut := NewShareCanvasUseCase(store)

			// Act
			shared, err := sut.Execute(context.Background(), "user-id", "canvas-id")

			// Assert
			if !errors.Is(err, tt.outputErr) {
				t.Fatalf("got %v, want %v", err, tt.outputErr)
			}
			stored := store.canvases.canvases["canvas-id"].ShareToken
			if shared.ShareToken != stored || (stored == "") != (tt.outputErr != nil) {
				t.Errorf("returned %q, left %q", shared.ShareToken, stored)
			}
			if tt.input.ShareToken != "" && stored != tt.input.ShareToken {
				t.Errorf("replaced the token with %q", stored)
			}
		})
	}
}
