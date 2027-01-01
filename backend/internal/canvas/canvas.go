package canvas

import (
	"fmt"
	"time"
	"unicode/utf8"
)

// The columns of the titles check the same length.
const MaxTitleLength = 100

var ErrTitleTooLong = fmt.Errorf("title must be at most %d characters long", MaxTitleLength)

type Canvas struct {
	ID        string
	OwnerID   string
	Title     string
	Kind      Kind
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
func NewCanvas(id, ownerID, title, kind, frame string, blocks Blocks) (Canvas, error) {
	canvasKind, err := NewKind(kind)
	if err != nil {
		return Canvas{}, err
	}
	canvasFrame, err := NewFrame(frame)
	if err != nil {
		return Canvas{}, err
	}
	if err := validateTitle(title); err != nil {
		return Canvas{}, err
	}
	if err := blocks.validate(); err != nil {
		return Canvas{}, err
	}
	if err := blocks.validateFor(canvasKind); err != nil {
		return Canvas{}, err
	}
	return Canvas{ID: id, OwnerID: ownerID, Title: title, Kind: canvasKind, Frame: canvasFrame, Blocks: blocks}, nil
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
	patch(&c.Blocks.KeyPartners, p.Blocks.KeyPartners)
	patch(&c.Blocks.KeyActivities, p.Blocks.KeyActivities)
	patch(&c.Blocks.KeyResources, p.Blocks.KeyResources)
	patch(&c.Blocks.CustomerRelationships, p.Blocks.CustomerRelationships)
	if err := validateTitle(c.Title); err != nil {
		return Canvas{}, err
	}
	if err := c.Blocks.validate(); err != nil {
		return Canvas{}, err
	}
	if err := c.Blocks.validateFor(c.Kind); err != nil {
		return Canvas{}, err
	}
	return c, nil
}

func (c Canvas) RevertTo(r Revision) Canvas {
	c.Title, c.Frame, c.Blocks = r.Title, r.Frame, r.Blocks
	return c
}

func validateTitle(title string) error {
	if utf8.RuneCountInString(title) > MaxTitleLength {
		return ErrTitleTooLong
	}
	return nil
}

func patch(field, to *string) {
	if to != nil {
		*field = *to
	}
}
