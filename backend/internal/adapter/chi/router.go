package chi

import (
	"net/http"

	"github.com/go-chi/chi/v5"
)

type Router struct {
	mux chi.Router
}

func NewRouter() *Router {
	return &Router{mux: chi.NewRouter()}
}

func (r *Router) ServeHTTP(w http.ResponseWriter, req *http.Request) {
	r.mux.ServeHTTP(w, req)
}

func (r *Router) Use(middlewares ...func(http.Handler) http.Handler) {
	r.mux.Use(middlewares...)
}

func (r *Router) With(middlewares ...func(http.Handler) http.Handler) *Router {
	return &Router{mux: r.mux.With(middlewares...)}
}

func (r *Router) Route(pattern string, fn func(r *Router)) {
	r.mux.Route(pattern, func(sub chi.Router) {
		fn(&Router{mux: sub})
	})
}

func (r *Router) Mount(pattern string, handler http.Handler) {
	r.mux.Mount(pattern, handler)
}

func (r *Router) Get(pattern string, handler http.HandlerFunc) {
	r.mux.Get(pattern, handler)
}

func (r *Router) Post(pattern string, handler http.HandlerFunc) {
	r.mux.Post(pattern, handler)
}

func (r *Router) Patch(pattern string, handler http.HandlerFunc) {
	r.mux.Patch(pattern, handler)
}

func (r *Router) Delete(pattern string, handler http.HandlerFunc) {
	r.mux.Delete(pattern, handler)
}
