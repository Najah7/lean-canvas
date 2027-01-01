package rest

type BlocksRequest struct {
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
	KeyPartners            string `json:"keyPartners,omitempty"`
	KeyActivities          string `json:"keyActivities,omitempty"`
	KeyResources           string `json:"keyResources,omitempty"`
	CustomerRelationships  string `json:"customerRelationships,omitempty"`
}

// A block that is left out is not changed, and an empty string clears it.
type BlocksPatchRequest struct {
	Problem                *string `json:"problem,omitempty"`
	CustomerSegments       *string `json:"customerSegments,omitempty"`
	UniqueValueProposition *string `json:"uniqueValueProposition,omitempty"`
	Solution               *string `json:"solution,omitempty"`
	Channels               *string `json:"channels,omitempty"`
	RevenueStreams         *string `json:"revenueStreams,omitempty"`
	CostStructure          *string `json:"costStructure,omitempty"`
	KeyMetrics             *string `json:"keyMetrics,omitempty"`
	UnfairAdvantage        *string `json:"unfairAdvantage,omitempty"`
	ExistingAlternatives   *string `json:"existingAlternatives,omitempty"`
	EarlyAdopters          *string `json:"earlyAdopters,omitempty"`
	HighLevelConcept       *string `json:"highLevelConcept,omitempty"`
	KeyPartners            *string `json:"keyPartners,omitempty"`
	KeyActivities          *string `json:"keyActivities,omitempty"`
	KeyResources           *string `json:"keyResources,omitempty"`
	CustomerRelationships  *string `json:"customerRelationships,omitempty"`
}

type BlocksResponse struct {
	Problem                string `json:"problem" validate:"required"`
	CustomerSegments       string `json:"customerSegments" validate:"required"`
	UniqueValueProposition string `json:"uniqueValueProposition" validate:"required"`
	Solution               string `json:"solution" validate:"required"`
	Channels               string `json:"channels" validate:"required"`
	RevenueStreams         string `json:"revenueStreams" validate:"required"`
	CostStructure          string `json:"costStructure" validate:"required"`
	KeyMetrics             string `json:"keyMetrics" validate:"required"`
	UnfairAdvantage        string `json:"unfairAdvantage" validate:"required"`
	ExistingAlternatives   string `json:"existingAlternatives" validate:"required"`
	EarlyAdopters          string `json:"earlyAdopters" validate:"required"`
	HighLevelConcept       string `json:"highLevelConcept" validate:"required"`
	KeyPartners            string `json:"keyPartners" validate:"required"`
	KeyActivities          string `json:"keyActivities" validate:"required"`
	KeyResources           string `json:"keyResources" validate:"required"`
	CustomerRelationships  string `json:"customerRelationships" validate:"required"`
}
