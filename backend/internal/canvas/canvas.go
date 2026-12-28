package canvas

import "time"

type Canvas struct {
	ID        string
	UserID    string
	Title     string
	Frame     Frame
	Blocks    Blocks
	CreatedAt time.Time
	UpdatedAt time.Time
	// Moves only when the canvas is opened, not when it is edited.
	LastOpenedAt time.Time
}

// The times are left zero, because the repository decides them.
func NewCanvas(id, userID, title, frame string, blocks Blocks) (Canvas, error) {
	canvasFrame, err := NewFrame(frame)
	if err != nil {
		return Canvas{}, err
	}
	return Canvas{ID: id, UserID: userID, Title: title, Frame: canvasFrame, Blocks: blocks}, nil
}
