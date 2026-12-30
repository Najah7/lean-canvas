package chi

import (
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
)

type RoutePattern struct {
	// Left off the patterns, so that moving the API under another path does not change them.
	BasePath string
}

// Complete only in a handler or a middleware given to With, because routing is still going on before them.
func (p RoutePattern) Get(r *http.Request) string {
	return strings.TrimPrefix(chi.RouteContext(r.Context()).RoutePattern(), p.BasePath)
}
