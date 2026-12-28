package rest

type BlocksBody struct {
	Problem                string `json:"problem,omitempty"`
	CustomerSegments       string `json:"customerSegments,omitempty"`
	UniqueValueProposition string `json:"uniqueValueProposition,omitempty"`
	Solution               string `json:"solution,omitempty"`
	Channels               string `json:"channels,omitempty"`
	RevenueStreams         string `json:"revenueStreams,omitempty"`
	CostStructure          string `json:"costStructure,omitempty"`
	KeyMetrics             string `json:"keyMetrics,omitempty"`
	UnfairAdvantage        string `json:"unfairAdvantage,omitempty"`
	ExistingAlternatives   string `json:"existingAlternatives,omitempty"`
	EarlyAdopters          string `json:"earlyAdopters,omitempty"`
	HighLevelConcept       string `json:"highLevelConcept,omitempty"`
}
