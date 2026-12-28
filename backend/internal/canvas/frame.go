package canvas

import "errors"

var ErrInvalidFrame = errors.New("frame must be walnut, gold or oak")

type Frame string

const (
	FrameWalnut Frame = "walnut"
	FrameGold   Frame = "gold"
	FrameOak    Frame = "oak"
)

func NewFrame(frame string) (Frame, error) {
	switch f := Frame(frame); f {
	case FrameWalnut, FrameGold, FrameOak:
		return f, nil
	}
	return "", ErrInvalidFrame
}
