package main

import (
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/monitor"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
)

func main() {
	r := chi.NewRouter()
	r.Use(middleware.Logger)

	r.Route("/monitor", func(r chi.Router) {
		r.Get("/health", monitor.HealthHandler)
	})

	http.ListenAndServe(":3000", r)
}
