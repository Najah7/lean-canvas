package canvas

import "time"

type Revision struct {
	ID       string
	CanvasID string
	Blocks   Blocks
	Title    string
	Frame    Frame
	// Set on the revision a revert made.
	RestoredFrom *RevisionOrigin
	CreatedAt    time.Time
}

type RevisionOrigin struct {
	ID        string
	CreatedAt time.Time
}

func NewRevision(id string, canvas Canvas) Revision {
	return Revision{ID: id, CanvasID: canvas.ID, Blocks: canvas.Blocks, Title: canvas.Title, Frame: canvas.Frame}
}

// Matches reports whether reverting to r would leave the canvas as it is.
func (r Revision) Matches(canvas Canvas) bool {
	return r.Blocks == canvas.Blocks && r.Title == canvas.Title && r.Frame == canvas.Frame
}
