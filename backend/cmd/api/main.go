package main

import (
	"context"
	"log"
	"net/http"

	_ "github.com/Najah7/lean-canvas/backend/docs"
	"github.com/Najah7/lean-canvas/backend/internal/adapter/argon2id"
	"github.com/Najah7/lean-canvas/backend/internal/adapter/postgres"
	"github.com/Najah7/lean-canvas/backend/internal/adapter/ulid"
	"github.com/Najah7/lean-canvas/backend/internal/conf"
	"github.com/Najah7/lean-canvas/backend/internal/rest"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/jackc/pgx/v5/pgxpool"
	httpSwagger "github.com/swaggo/http-swagger"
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
	pool, err := pgxpool.New(context.Background(), conf.Database.URL)
	if err != nil {
		log.Fatalf("connect to database: %v", err)
	}
	defer pool.Close()

	r := chi.NewRouter()
	r.Use(middleware.Logger)
	r.Get("/docs/*", httpSwagger.WrapHandler)
	r.Mount("/", rest.NewRouter(postgres.NewAuthStore(pool), ulid.Generator{}, argon2id.Hasher{}))

	log.Print(http.ListenAndServe(":"+conf.Server.Port, r))
}
