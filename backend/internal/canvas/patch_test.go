package canvas

import (
	"errors"
	"testing"
)

func TestCanvasApply(t *testing.T) {
	title, empty, frame, unknown := "new", "", "gold", "steel"
	tests := []struct {
		name      string
		input     CanvasPatch
		output    Canvas
		outputErr error
	}{
		{
			name:   "nothing to change",
			input:  CanvasPatch{},
			output: Canvas{Title: "old", Frame: FrameOak, Blocks: Blocks{Problem: "p", Solution: "s"}},
		},
		{
			name:   "only the given fields change",
			input:  CanvasPatch{Title: &title, Frame: &frame, Blocks: BlocksPatch{Solution: &title}},
			output: Canvas{Title: "new", Frame: FrameGold, Blocks: Blocks{Problem: "p", Solution: "new"}},
		},
		{
			name:   "an empty string clears a field",
			input:  CanvasPatch{Blocks: BlocksPatch{Problem: &empty}},
			output: Canvas{Title: "old", Frame: FrameOak, Blocks: Blocks{Solution: "s"}},
		},
		{
			name:      "unknown frame",
			input:     CanvasPatch{Frame: &unknown},
			outputErr: ErrInvalidFrame,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := Canvas{Title: "old", Frame: FrameOak, Blocks: Blocks{Problem: "p", Solution: "s"}}

			// Act
			got, err := sut.Apply(tt.input)

			// Assert
			if !errors.Is(err, tt.outputErr) {
				t.Errorf("got %v, want %v", err, tt.outputErr)
			}
			if got != tt.output {
				t.Errorf("got %+v, want %+v", got, tt.output)
			}
		})
	}
}
