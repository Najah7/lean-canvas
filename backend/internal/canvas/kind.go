package canvas

import "errors"

var ErrInvalidKind = errors.New("kind must be lean or business")

// Decides which blocks a canvas has. It is fixed when the canvas is created.
type Kind string

const (
	KindLean     Kind = "lean"
	KindBusiness Kind = "business"
)

func NewKind(kind string) (Kind, error) {
	switch k := Kind(kind); k {
	case KindLean, KindBusiness:
		return k, nil
	// Clients that predate the kinds send none.
	case "":
		return KindLean, nil
	}
	return "", ErrInvalidKind
}
