package chi

import (
	"net/http"

	"github.com/go-chi/chi/v5"
)

type URLParams struct{}

func (URLParams) Get(r *http.Request, name string) string {
	return chi.URLParam(r, name)
}
