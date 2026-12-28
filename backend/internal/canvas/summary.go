package canvas

import "time"

type CanvasSummary struct {
	ID        string
	Title     string
	Frame     string
	CreatedAt time.Time
	UpdatedAt time.Time
}

type RevisionSummary struct {
	ID        string
	CreatedAt time.Time
}
