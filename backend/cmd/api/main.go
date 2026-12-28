package main

import (
	"context"
	"log"
	"net/http"

	_ "github.com/Najah7/lean-canvas/backend/docs"
	"github.com/Najah7/lean-canvas/backend/internal/adapter/argon2id"
	"github.com/Najah7/lean-canvas/backend/internal/adapter/chi"
	"github.com/Najah7/lean-canvas/backend/internal/adapter/postgres"
	"github.com/Najah7/lean-canvas/backend/internal/adapter/swagger"
	"github.com/Najah7/lean-canvas/backend/internal/adapter/ulid"
	"github.com/Najah7/lean-canvas/backend/internal/auth"
	"github.com/Najah7/lean-canvas/backend/internal/conf"
	"github.com/Najah7/lean-canvas/backend/internal/rest"
)

// @title           Lean Canvas API
// @version         1.0
// @description     Lean Canvas backend API
// @BasePath        /api/v1
func main() {
	conf, err := conf.Load()
	if err != nil {
		log.Fatalf("load config: %v", err)
	}
	pool, err := postgres.NewPool(context.Background(), conf.Database.URL)
	if err != nil {
		log.Fatalf("connect to database: %v", err)
	}
	defer pool.Close()

	r := chi.NewRouter()
	r.Use(chi.RequestLogger)
	r.Get("/docs/*", swagger.UI())
	r.Mount("/", newRouter(postgres.NewAuthStore(pool), ulid.Generator{}, argon2id.Hasher{}))

	log.Print(http.ListenAndServe(":"+conf.Server.Port, r))
}

func newRouter(authStore auth.Store, idGenerator auth.IDGenerator, hasher auth.PasswordHasher) http.Handler {
	signup := rest.NewSignupHandler(auth.NewSignupUseCase(authStore, idGenerator, hasher))
	login := rest.NewLoginHandler(auth.NewLoginUseCase(authStore, idGenerator, hasher))
	logout := rest.NewLogoutHandler(auth.NewLogoutUseCase(authStore))

	r := chi.NewRouter()
	r.Route("/api/v1", func(r *chi.Router) {
		r.Post("/signup", signup.Handle)
		r.Post("/login", login.Handle)
		r.Post("/logout", logout.Handle)

		r.Route("/monitor", func(r *chi.Router) {
			r.Get("/health", rest.HealthHandler)
		})
	})
	return r
}
