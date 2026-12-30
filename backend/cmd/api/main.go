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
	"github.com/Najah7/lean-canvas/backend/internal/canvas"
	"github.com/Najah7/lean-canvas/backend/internal/conf"
	"github.com/Najah7/lean-canvas/backend/internal/ratelimit"
	"github.com/Najah7/lean-canvas/backend/internal/rest"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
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
	r.Mount("/", newRouter(postgres.NewAuthStore(pool), postgres.NewCanvasStore(pool), postgres.NewRatelimitStore(pool), ulid.Generator{}, argon2id.Hasher{}, chi.URLParams{}, pool))

	log.Print(http.ListenAndServe(":"+conf.Server.Port, r))
}

const basePath = "/api/v1"

func newRouter(authStore auth.Store, canvasStore canvas.Store, ratelimitStore ratelimit.Store, idGenerator auth.IDGenerator, hasher auth.PasswordHasher, params rest.URLParams, database rest.Pinger) http.Handler {
	authenticate := middleware.NewAuthenticator(auth.NewVerifySessionUseCase(authStore), rest.WriteError, rest.WriteInternalError)
	routePattern := chi.RoutePattern{BasePath: basePath}
	userRateLimiter := middleware.NewRateLimiter(ratelimit.NewConsumeByUserUseCase(ratelimitStore), middleware.UserID, routePattern.Get, rest.WriteError, rest.WriteInternalError)
	ipRateLimiter := middleware.NewRateLimiter(ratelimit.NewConsumeByIPUseCase(ratelimitStore), middleware.ClientIP, routePattern.Get, rest.WriteError, rest.WriteInternalError)

	signup := rest.NewSignupHandler(auth.NewSignupUseCase(authStore, idGenerator, hasher))
	login := rest.NewLoginHandler(auth.NewLoginUseCase(authStore, idGenerator, hasher))
	logout := rest.NewLogoutHandler(auth.NewLogoutUseCase(authStore))
	getMe := rest.NewGetMeHandler(auth.NewGetUserUseCase(authStore))

	createCanvas := rest.NewCreateCanvasHandler(canvas.NewCreateCanvasUseCase(canvasStore, idGenerator))
	listCanvases := rest.NewListCanvasesHandler(canvas.NewListCanvasesUseCase(canvasStore))
	getCanvas := rest.NewGetCanvasHandler(canvas.NewGetCanvasUseCase(canvasStore), params)
	updateCanvas := rest.NewUpdateCanvasHandler(canvas.NewUpdateCanvasUseCase(canvasStore, idGenerator), params)
	deleteCanvas := rest.NewDeleteCanvasHandler(canvas.NewDeleteCanvasUseCase(canvasStore), params)
	shareCanvas := rest.NewShareCanvasHandler(canvas.NewShareCanvasUseCase(canvasStore), params)
	unshareCanvas := rest.NewUnshareCanvasHandler(canvas.NewUnshareCanvasUseCase(canvasStore), params)
	getSharedCanvas := rest.NewGetSharedCanvasHandler(canvas.NewGetSharedCanvasUseCase(canvasStore))
	listRevisions := rest.NewListRevisionsHandler(canvas.NewListRevisionsUseCase(canvasStore), params)
	getRevision := rest.NewGetRevisionHandler(canvas.NewGetRevisionUseCase(canvasStore), params)
	revertCanvas := rest.NewRevertCanvasHandler(canvas.NewRevertCanvasUseCase(canvasStore, idGenerator), params)

	openCanvas := rest.NewOpenCanvasHandler(canvas.NewOpenCanvasUseCase(canvasStore), params)
	restoreCanvas := rest.NewRestoreCanvasHandler(canvas.NewRestoreCanvasUseCase(canvasStore), params)

	monitorDatabase := rest.NewMonitorDatabaseHandler(database)

	r := chi.NewRouter()
	r.Route(basePath, func(r *chi.Router) {
		r.With(ipRateLimiter.Limit).Post("/signup", signup.Handle)
		r.With(ipRateLimiter.Limit).Post("/login", login.Handle)
		r.Post("/logout", logout.Handle)

		r.Route("/me", func(r *chi.Router) {
			r.Use(authenticate.Middleware)
			r.Get("/", getMe.Handle)
		})

		r.Route("/canvases", func(r *chi.Router) {
			r.Use(authenticate.Middleware)
			r.With(userRateLimiter.Limit).Post("/", createCanvas.Handle)
			r.Get("/", listCanvases.Handle)
			r.Get("/{canvasID}", getCanvas.Handle)
			r.With(userRateLimiter.Limit).Patch("/{canvasID}", updateCanvas.Handle)
			r.Delete("/{canvasID}", deleteCanvas.Handle)
			r.Post("/{canvasID}:open", openCanvas.Handle)
			r.Post("/{canvasID}:restore", restoreCanvas.Handle)
			r.Post("/{canvasID}:share", shareCanvas.Handle)
			r.Post("/{canvasID}:unshare", unshareCanvas.Handle)
			r.Get("/{canvasID}/revisions", listRevisions.Handle)
			r.With(userRateLimiter.Limit).Post("/{canvasID}/revisions/{revisionID}:revert", revertCanvas.Handle)
			r.Get("/{canvasID}@{revisionID}", getRevision.Handle)
		})

		r.Get("/shared-canvases", getSharedCanvas.Handle)

		r.Route("/monitor/health", func(r *chi.Router) {
			r.Get("/www", rest.MonitorWWWHandler)
			r.Get("/database", monitorDatabase.Handle)
		})
	})
	return r
}
