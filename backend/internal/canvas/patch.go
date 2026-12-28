package canvas

// A nil field is left as it is.
type CanvasPatch struct {
	Title  *string
	Frame  *string
	Blocks BlocksPatch
}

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

func (c Canvas) Apply(patch CanvasPatch) (Canvas, error) {
	if patch.Frame != nil {
		frame, err := NewFrame(*patch.Frame)
		if err != nil {
			return Canvas{}, err
		}
		c.Frame = frame
	}
	change(&c.Title, patch.Title)
	change(&c.Blocks.Problem, patch.Blocks.Problem)
	change(&c.Blocks.CustomerSegments, patch.Blocks.CustomerSegments)
	change(&c.Blocks.UniqueValueProposition, patch.Blocks.UniqueValueProposition)
	change(&c.Blocks.Solution, patch.Blocks.Solution)
	change(&c.Blocks.Channels, patch.Blocks.Channels)
	change(&c.Blocks.RevenueStreams, patch.Blocks.RevenueStreams)
	change(&c.Blocks.CostStructure, patch.Blocks.CostStructure)
	change(&c.Blocks.KeyMetrics, patch.Blocks.KeyMetrics)
	change(&c.Blocks.UnfairAdvantage, patch.Blocks.UnfairAdvantage)
	change(&c.Blocks.ExistingAlternatives, patch.Blocks.ExistingAlternatives)
	change(&c.Blocks.EarlyAdopters, patch.Blocks.EarlyAdopters)
	change(&c.Blocks.HighLevelConcept, patch.Blocks.HighLevelConcept)
	return c, nil
}

func change(field, to *string) {
	if to != nil {
		*field = *to
	}
}
