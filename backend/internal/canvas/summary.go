package canvas

import "time"

type CanvasSummary struct {
	ID           string
	Title        string
	Kind         string
	Frame        string
	Blocks       Blocks
	CreatedAt    time.Time
	UpdatedAt    time.Time
	LastOpenedAt time.Time
}
