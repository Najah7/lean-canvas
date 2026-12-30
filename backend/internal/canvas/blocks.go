package canvas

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
