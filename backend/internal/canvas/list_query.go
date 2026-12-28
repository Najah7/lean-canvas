package canvas

import (
	"errors"
	"strings"
	"time"
)

const (
	// Divisible by both column counts of the list, so that a page does not end in a partial row.
	DefaultPageSize = 24
	MaxPageSize     = 100
)

var (
	ErrInvalidSort      = errors.New("sort must be opened or name")
	ErrInvalidPageSize  = errors.New("limit must be between 1 and 100")
	ErrInvalidPageToken = errors.New("invalid page token")
)

type CanvasSort string

const (
	SortOpened CanvasSort = "opened"
	SortName   CanvasSort = "name"
)

// The last canvas of a page. The next page starts after it, even if canvases were added before it meanwhile.
type PageCursor struct {
	Sort         CanvasSort
	LastOpenedAt time.Time
	Title        string
	ID           string
}

type ListQuery struct {
	Sort   CanvasSort
	Search string
	// Nil for the first page.
	Cursor *PageCursor
	Limit  int
}

func NewListQuery(sort, search string, cursor *PageCursor, limit int) (ListQuery, error) {
	order := CanvasSort(sort)
	switch order {
	case "":
		order = SortOpened
	case SortOpened, SortName:
	default:
		return ListQuery{}, ErrInvalidSort
	}
	if limit < 1 || limit > MaxPageSize {
		return ListQuery{}, ErrInvalidPageSize
	}
	// A position in one order means nothing in another.
	if cursor != nil && cursor.Sort != order {
		return ListQuery{}, ErrInvalidPageToken
	}
	return ListQuery{Sort: order, Search: strings.TrimSpace(search), Cursor: cursor, Limit: limit}, nil
}
