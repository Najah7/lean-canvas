package canvas

import "time"

type Revision struct {
	ID        string
	CanvasID  string
	Blocks    Blocks
	CreatedAt time.Time
}

func NewRevision(id string, canvas Canvas) Revision {
	return Revision{ID: id, CanvasID: canvas.ID, Blocks: canvas.Blocks}
}
