package canvas

import (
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
