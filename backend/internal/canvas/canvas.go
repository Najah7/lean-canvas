package canvas

import "time"

type Canvas struct {
	ID        string
	OwnerID   string
	Title     string
	Frame     Frame
	Blocks    Blocks
	CreatedAt time.Time
	UpdatedAt time.Time
	// Moves only when the canvas is opened, not when it is edited.
	LastOpenedAt time.Time
	// Empty while the canvas is not shared.
	ShareToken string
}

// A nil field is left as it is.
type CanvasPatch struct {
	Title  *string
	Frame  *string
	Blocks BlocksPatch
}

// The times are left zero, because the repository decides them.
func NewCanvas(id, ownerID, title, frame string, blocks Blocks) (Canvas, error) {
	canvasFrame, err := NewFrame(frame)
	if err != nil {
		return Canvas{}, err
	}
	return Canvas{ID: id, OwnerID: ownerID, Title: title, Frame: canvasFrame, Blocks: blocks}, nil
}

func (c Canvas) Patch(p CanvasPatch) (Canvas, error) {
	if p.Frame != nil {
		frame, err := NewFrame(*p.Frame)
		if err != nil {
			return Canvas{}, err
		}
		c.Frame = frame
	}
	patch(&c.Title, p.Title)
	patch(&c.Blocks.Problem, p.Blocks.Problem)
	patch(&c.Blocks.CustomerSegments, p.Blocks.CustomerSegments)
	patch(&c.Blocks.UniqueValueProposition, p.Blocks.UniqueValueProposition)
	patch(&c.Blocks.Solution, p.Blocks.Solution)
	patch(&c.Blocks.Channels, p.Blocks.Channels)
	patch(&c.Blocks.RevenueStreams, p.Blocks.RevenueStreams)
	patch(&c.Blocks.CostStructure, p.Blocks.CostStructure)
	patch(&c.Blocks.KeyMetrics, p.Blocks.KeyMetrics)
	patch(&c.Blocks.UnfairAdvantage, p.Blocks.UnfairAdvantage)
	patch(&c.Blocks.ExistingAlternatives, p.Blocks.ExistingAlternatives)
	patch(&c.Blocks.EarlyAdopters, p.Blocks.EarlyAdopters)
	patch(&c.Blocks.HighLevelConcept, p.Blocks.HighLevelConcept)
	return c, nil
}

func (c Canvas) RevertTo(r Revision) Canvas {
	c.Title, c.Frame, c.Blocks = r.Title, r.Frame, r.Blocks
	return c
}

func patch(field, to *string) {
	if to != nil {
		*field = *to
	}
}
