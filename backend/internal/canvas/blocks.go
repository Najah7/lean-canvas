package canvas

import (
	"errors"
	"fmt"
	"unicode/utf8"
)

// The columns of the block contents check the same lengths.
const (
	MaxBlockLength    = 500
	MaxSubFieldLength = 150
)

var (
	ErrBlockTooLong    = fmt.Errorf("must be at most %d characters long", MaxBlockLength)
	ErrSubFieldTooLong = fmt.Errorf("must be at most %d characters long", MaxSubFieldLength)
	ErrBlockNotOfKind  = errors.New("the kind of the canvas has no such block")
)

// An empty string means that nothing is written in the block.
type Blocks struct {
	Problem                string
	CustomerSegments       string
	UniqueValueProposition string
	Solution               string
	Channels               string
	RevenueStreams         string
	CostStructure          string
	KeyMetrics             string
	UnfairAdvantage        string
	ExistingAlternatives   string
	EarlyAdopters          string
	HighLevelConcept       string
	KeyPartners            string
	KeyActivities          string
	KeyResources           string
	CustomerRelationships  string
}

// A nil field is left as it is.
type BlocksPatch struct {
	Problem                *string
	CustomerSegments       *string
	UniqueValueProposition *string
	Solution               *string
	Channels               *string
	RevenueStreams         *string
	CostStructure          *string
	KeyMetrics             *string
	UnfairAdvantage        *string
	ExistingAlternatives   *string
	EarlyAdopters          *string
	HighLevelConcept       *string
	KeyPartners            *string
	KeyActivities          *string
	KeyResources           *string
	CustomerRelationships  *string
}

// Reports the first block written that a canvas of the kind does not have.
func (b Blocks) validateFor(kind Kind) error {
	type block struct{ key, content string }
	others := []block{
		{"keyPartners", b.KeyPartners},
		{"keyActivities", b.KeyActivities},
		{"keyResources", b.KeyResources},
		{"customerRelationships", b.CustomerRelationships},
	}
	if kind == KindBusiness {
		others = []block{
			{"problem", b.Problem},
			{"solution", b.Solution},
			{"keyMetrics", b.KeyMetrics},
			{"unfairAdvantage", b.UnfairAdvantage},
			{"existingAlternatives", b.ExistingAlternatives},
			{"earlyAdopters", b.EarlyAdopters},
			{"highLevelConcept", b.HighLevelConcept},
		}
	}
	for _, other := range others {
		if other.content != "" {
			return fmt.Errorf("%s: %w", other.key, ErrBlockNotOfKind)
		}
	}
	return nil
}

// The error names the first block that is too long, by the key that requests and the database use.
func (b Blocks) validate() error {
	for _, block := range []struct{ key, content string }{
		{"problem", b.Problem},
		{"customerSegments", b.CustomerSegments},
		{"uniqueValueProposition", b.UniqueValueProposition},
		{"solution", b.Solution},
		{"channels", b.Channels},
		{"revenueStreams", b.RevenueStreams},
		{"costStructure", b.CostStructure},
		{"keyMetrics", b.KeyMetrics},
		{"unfairAdvantage", b.UnfairAdvantage},
		{"keyPartners", b.KeyPartners},
		{"keyActivities", b.KeyActivities},
		{"keyResources", b.KeyResources},
		{"customerRelationships", b.CustomerRelationships},
	} {
		if utf8.RuneCountInString(block.content) > MaxBlockLength {
			return fmt.Errorf("%s: %w", block.key, ErrBlockTooLong)
		}
	}
	for _, subField := range []struct{ key, content string }{
		{"existingAlternatives", b.ExistingAlternatives},
		{"earlyAdopters", b.EarlyAdopters},
		{"highLevelConcept", b.HighLevelConcept},
	} {
		if utf8.RuneCountInString(subField.content) > MaxSubFieldLength {
			return fmt.Errorf("%s: %w", subField.key, ErrSubFieldTooLong)
		}
	}
	return nil
}
