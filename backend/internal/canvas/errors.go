package canvas

import "errors"

// Repositories return these instead of driver errors, so that use cases do not depend on the database.
var (
	ErrCanvasNotFound   = errors.New("canvas not found")
	ErrRevisionNotFound = errors.New("revision not found")
)
