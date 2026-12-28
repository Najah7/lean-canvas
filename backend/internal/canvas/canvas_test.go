package canvas

import (
	"errors"
	"testing"
)

func TestNewCanvas(t *testing.T) {
	tests := []struct {
		name      string
		input     string
		output    Frame
		outputErr error
	}{
		{name: "known frame", input: "oak", output: FrameOak},
		{name: "unknown frame", input: "silver", outputErr: ErrInvalidFrame},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := NewCanvas

			// Act
			got, err := sut("canvas-id", "user-id", "title", tt.input, Blocks{})

			// Assert
			if !errors.Is(err, tt.outputErr) || got.Frame != tt.output {
				t.Errorf("got %q, %v; want %q, %v", got.Frame, err, tt.output, tt.outputErr)
			}
		})
	}
}
