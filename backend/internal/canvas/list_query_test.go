package canvas

import (
	"errors"
	"testing"
)

func TestNewListQuery(t *testing.T) {
	type queryInput struct {
		sort, search string
		cursor       *PageCursor
		limit        int
	}
	tests := []struct {
		name      string
		input     queryInput
		output    ListQuery
		outputErr error
	}{
		{
			name:   "sorted by opening time unless told otherwise",
			input:  queryInput{search: " box ", limit: 1},
			output: ListQuery{Sort: SortOpened, Search: "box", Limit: 1},
		},
		{name: "unknown sort", input: queryInput{sort: "size", limit: 1}, outputErr: ErrInvalidSort},
		{name: "no room", input: queryInput{limit: 0}, outputErr: ErrInvalidPageSize},
		{name: "too many", input: queryInput{limit: 101}, outputErr: ErrInvalidPageSize},
		{
			name:      "cursor of another order",
			input:     queryInput{sort: "name", limit: 1, cursor: &PageCursor{Sort: SortOpened}},
			outputErr: ErrInvalidPageToken,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := NewListQuery

			// Act
			got, err := sut(tt.input.sort, tt.input.search, tt.input.cursor, tt.input.limit)

			// Assert
			if !errors.Is(err, tt.outputErr) || got != tt.output {
				t.Errorf("got %+v, %v; want %+v, %v", got, err, tt.output, tt.outputErr)
			}
		})
	}
}
