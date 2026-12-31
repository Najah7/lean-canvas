package postgres

import (
	"context"
	"testing"
)

func TestQueryName(t *testing.T) {
	tests := []struct {
		name   string
		input  string
		output string
	}{
		{
			name:   "query of sqlc",
			input:  "-- name: GetUser :one\nSELECT id FROM users WHERE email = $1\n",
			output: "GetUser",
		},
		{
			name:   "statement without a name",
			input:  "begin",
			output: "BEGIN",
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := queryName

			// Act
			got := sut(context.Background(), tt.input)

			// Assert
			if got != tt.output {
				t.Errorf("queryName() = %q, want %q", got, tt.output)
			}
		})
	}
}
