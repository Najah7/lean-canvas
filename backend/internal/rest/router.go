package rest

import (
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
	"github.com/go-chi/chi/v5"
)

// The routes and their use cases are wired here rather than in main, so that feature tests exercise the same wiring.
func NewRouter(authStore auth.Store, idGenerator auth.IDGenerator, hasher auth.PasswordHasher) http.Handler {
	signup := NewSignupHandler(auth.NewSignupUseCase(authStore, idGenerator, hasher))
	login := NewLoginHandler(auth.NewLoginUseCase(authStore, idGenerator, hasher))
	logout := NewLogoutHandler(auth.NewLogoutUseCase(authStore))

	r := chi.NewRouter()
	r.Route("/api/v1", func(r chi.Router) {
		r.Post("/signup", signup.Handle)
		r.Post("/login", login.Handle)
		r.Post("/logout", logout.Handle)

		r.Route("/monitor", func(r chi.Router) {
			r.Get("/health", HealthHandler)
		})
	})
	return r
}
