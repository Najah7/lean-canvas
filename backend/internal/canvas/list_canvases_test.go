package canvas

import (
	"context"
	"slices"
	"testing"
)

func TestListCanvases(t *testing.T) {
	type listInput struct {
		userID string
		limit  int
	}
	tests := []struct {
		name       string
		input      listInput
		output     []string
		outputNext string
	}{
		{name: "own canvases only", input: listInput{userID: "user-id", limit: 3}, output: []string{"b", "a"}},
		{name: "more than a page", input: listInput{userID: "user-id", limit: 1}, output: []string{"b"}, outputNext: "b"},
		{name: "no canvas", input: listInput{userID: "new-user", limit: 1}, output: []string{}},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := &fakeStore{canvases: fakeCanvasRepository{canvases: map[string]Canvas{
				"a":     {ID: "a", OwnerID: "user-id"},
				"b":     {ID: "b", OwnerID: "user-id"},
				"other": {ID: "other", OwnerID: "other-id"},
			}}}
			sut := NewListCanvasesUseCase(store)

			// Act
			got, err := sut.Execute(context.Background(), tt.input.userID, ListQuery{Sort: SortOpened, Limit: tt.input.limit})

			// Assert
			ids := []string{}
			for _, summary := range got.Canvases {
				ids = append(ids, summary.ID)
			}
			next := ""
			if got.Next != nil {
				next = got.Next.ID
			}
			if err != nil || !slices.Equal(ids, tt.output) || next != tt.outputNext {
				t.Errorf("got %v, %q, %v; want %v, %q", ids, next, err, tt.output, tt.outputNext)
			}
		})
	}
}
