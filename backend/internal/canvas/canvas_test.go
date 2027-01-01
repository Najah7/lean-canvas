package canvas

import (
	"errors"
	"strings"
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
			got, err := sut("canvas-id", "user-id", "title", "lean", tt.input, Blocks{})

			// Assert
			if !errors.Is(err, tt.outputErr) || got.Frame != tt.output {
				t.Errorf("got %q, %v; want %q, %v", got.Frame, err, tt.output, tt.outputErr)
			}
		})
	}
}

func TestCanvasPatch(t *testing.T) {
	title, empty, frame, unknown := "new", "", "gold", "steel"
	longTitle, longBlock := strings.Repeat("a", 101), strings.Repeat("a", 501)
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
		{
			name:      "title too long",
			input:     CanvasPatch{Title: &longTitle},
			outputErr: ErrTitleTooLong,
		},
		{
			name:      "block too long",
			input:     CanvasPatch{Blocks: BlocksPatch{Solution: &longBlock}},
			outputErr: ErrBlockTooLong,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := Canvas{Title: "old", Frame: FrameOak, Blocks: Blocks{Problem: "p", Solution: "s"}}

			// Act
			got, err := sut.Patch(tt.input)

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

func TestNewCanvasLength(t *testing.T) {
	type newCanvasInput struct {
		title  string
		blocks Blocks
	}
	tests := []struct {
		name      string
		input     newCanvasInput
		outputErr error
	}{
		{
			name:  "longest title, block and sub field, counted in characters",
			input: newCanvasInput{title: strings.Repeat("あ", 100), blocks: Blocks{Problem: strings.Repeat("あ", 500), HighLevelConcept: strings.Repeat("あ", 150)}},
		},
		{
			name:      "title too long",
			input:     newCanvasInput{title: strings.Repeat("a", 101)},
			outputErr: ErrTitleTooLong,
		},
		{
			name:      "block too long",
			input:     newCanvasInput{blocks: Blocks{Problem: strings.Repeat("a", 501)}},
			outputErr: ErrBlockTooLong,
		},
		{
			name:      "sub field too long",
			input:     newCanvasInput{blocks: Blocks{HighLevelConcept: strings.Repeat("a", 151)}},
			outputErr: ErrSubFieldTooLong,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := NewCanvas

			// Act
			_, err := sut("canvas-id", "user-id", tt.input.title, "lean", "oak", tt.input.blocks)

			// Assert
			if !errors.Is(err, tt.outputErr) {
				t.Errorf("got %v, want %v", err, tt.outputErr)
			}
		})
	}
}

func TestNewCanvasKind(t *testing.T) {
	type newCanvasInput struct {
		kind   string
		blocks Blocks
	}
	tests := []struct {
		name      string
		input     newCanvasInput
		output    Kind
		outputErr error
	}{
		{name: "lean", input: newCanvasInput{kind: "lean", blocks: Blocks{Problem: "p", Channels: "c"}}, output: KindLean},
		{name: "business", input: newCanvasInput{kind: "business", blocks: Blocks{KeyPartners: "p", Channels: "c"}}, output: KindBusiness},
		{name: "left out", input: newCanvasInput{}, output: KindLean},
		{name: "unknown", input: newCanvasInput{kind: "other"}, outputErr: ErrInvalidKind},
		{name: "business block on lean", input: newCanvasInput{kind: "lean", blocks: Blocks{KeyPartners: "p"}}, outputErr: ErrBlockNotOfKind},
		{name: "lean block on business", input: newCanvasInput{kind: "business", blocks: Blocks{Problem: "p"}}, outputErr: ErrBlockNotOfKind},
		{name: "sub field on business", input: newCanvasInput{kind: "business", blocks: Blocks{EarlyAdopters: "p"}}, outputErr: ErrBlockNotOfKind},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := NewCanvas

			// Act
			got, err := sut("canvas-id", "user-id", "title", tt.input.kind, "oak", tt.input.blocks)

			// Assert
			if !errors.Is(err, tt.outputErr) || got.Kind != tt.output {
				t.Errorf("got %q, %v; want %q, %v", got.Kind, err, tt.output, tt.outputErr)
			}
		})
	}
}
