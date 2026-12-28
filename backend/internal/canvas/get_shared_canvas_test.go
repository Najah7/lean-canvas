package canvas

import (
	"context"
	"errors"
	"testing"
)

func TestGetSharedCanvas(t *testing.T) {
	tests := []struct {
		name      string
		input     string
		output    string
		outputErr error
	}{
		{name: "shared canvas", input: "token", output: "shared-id"},
		{name: "unknown token", input: "unknown", outputErr: ErrCanvasNotFound},
		{name: "no token does not match a canvas that is not shared", input: "", outputErr: ErrCanvasNotFound},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := &fakeStore{canvases: fakeCanvasRepository{canvases: map[string]Canvas{
				"shared-id":  {ID: "shared-id", ShareToken: "token"},
				"private-id": {ID: "private-id"},
			}}}
			sut := NewGetSharedCanvasUseCase(store)

			// Act
			found, err := sut.Execute(context.Background(), tt.input)

			// Assert
			if !errors.Is(err, tt.outputErr) || found.ID != tt.output {
				t.Errorf("got %q, %v", found.ID, err)
			}
		})
	}
}
