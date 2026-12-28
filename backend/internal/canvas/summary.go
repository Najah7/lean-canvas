package canvas

import "time"

type CanvasSummary struct {
	ID           string
	Title        string
	Frame        string
	Blocks       Blocks
	CreatedAt    time.Time
	UpdatedAt    time.Time
	LastOpenedAt time.Time
}

type RevisionSummary struct {
	ID        string
	CreatedAt time.Time
}
