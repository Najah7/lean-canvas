package canvas

import (
	"context"
	"errors"
	"slices"
	"testing"
)

func TestListCanvases(t *testing.T) {
	tests := []struct {
		name   string
		input  string
		output []string
	}{
		{name: "own canvases only", input: "user-id", output: []string{"canvas-id"}},
		{name: "no canvas", input: "new-user", output: []string{}},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := &fakeStore{canvases: fakeCanvasRepository{canvases: map[string]Canvas{"canvas-id": {ID: "canvas-id", OwnerID: "user-id"}, "other-canvas": {ID: "other-canvas", OwnerID: "other-id"}}}}
			sut := NewListCanvasesUseCase(store)

			// Act
			got, err := sut.Execute(context.Background(), tt.input)

			// Assert
			ids := []string{}
			for _, summary := range got {
				ids = append(ids, summary.ID)
			}
			if !errors.Is(err, nil) || !slices.Equal(ids, tt.output) {
				t.Errorf("got %v, %v; want %v", ids, err, tt.output)
			}
		})
	}
}
