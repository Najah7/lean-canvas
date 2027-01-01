package main

import (
	"context"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	_ "github.com/Najah7/lean-canvas/backend/docs"
	"github.com/Najah7/lean-canvas/backend/internal/adapter/argon2id"
	"github.com/Najah7/lean-canvas/backend/internal/adapter/chi"
	"github.com/Najah7/lean-canvas/backend/internal/adapter/otel"
	"github.com/Najah7/lean-canvas/backend/internal/adapter/postgres"
	"github.com/Najah7/lean-canvas/backend/internal/adapter/smtp"
	"github.com/Najah7/lean-canvas/backend/internal/adapter/swagger"
	"github.com/Najah7/lean-canvas/backend/internal/adapter/turnstile"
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
	slog.SetDefault(otel.NewStdoutLogger())
	conf, err := conf.Load()
	if err != nil {
		logFailure("load config failed", err)
		os.Exit(1)
	}
	shutdownTelemetry, err := otel.Setup(context.Background(), serviceName, conf.Telemetry.OTLPEnabled)
	if err != nil {
		logFailure("set up telemetry failed", err)
		os.Exit(1)
	}

	err = serve(conf)
	if err != nil {
		logFailure("server failed", err)
	}

	ctx, cancel := context.WithTimeout(context.Background(), telemetryShutdownTimeout)
	defer cancel()
	if shutdownErr := shutdownTelemetry(ctx); shutdownErr != nil {
		logFailure("shut down telemetry failed", shutdownErr)
	}
	if err != nil {
		os.Exit(1)
	}
}

// Together within the 10 seconds Cloud Run waits between SIGTERM and SIGKILL.
const (
	serverShutdownTimeout    = 7 * time.Second
	telemetryShutdownTimeout = 2 * time.Second
)

// Returns once the server has stopped, either on a signal or on a failure.
func serve(conf conf.ApplicationConf) error {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	pool, err := postgres.NewPool(ctx, conf.Database.URL)
	if err != nil {
		return fmt.Errorf("connect to database: %w", err)
	}
	defer pool.Close()

	if conf.Turnstile.SecretKey == "" {
		slog.Info("signups and logins are not verified, as TURNSTILE_SECRET_KEY is not set", slog.String("event.name", "app.start"))
	}

	if conf.Mail.Host == "" {
		slog.Info("mails are not sent, as SMTP_HOST is not set", slog.String("event.name", "app.start"))
	}

	requestLogger := middleware.NewRequestLogger(chi.RoutePattern{}.Get)
	recoverer := middleware.NewRecoverer(rest.WriteErrorMessage)

	r := chi.NewRouter()
	r.Use(chi.Tracing(serviceName), requestLogger.Middleware, recoverer.Middleware)
	r.Get("/docs/*", swagger.UI())
	r.Mount("/", newRouter(postgres.NewAuthStore(pool), postgres.NewCanvasStore(pool), postgres.NewRatelimitStore(pool), ulid.Generator{}, argon2id.Hasher{}, turnstile.NewVerifier(conf.Turnstile.SecretKey), smtp.NewMailer(conf.Mail.Host, conf.Mail.Port, conf.Mail.Username, conf.Mail.Password, conf.Mail.From, conf.App.Origin), chi.URLParams{}, pool))

	server := &http.Server{
		Addr:     ":" + conf.Server.Port,
		Handler:  r,
		ErrorLog: slog.NewLogLogger(slog.Default().Handler(), slog.LevelError),
	}
	failed := make(chan error, 1)
	go func() { failed <- server.ListenAndServe() }()
	slog.Info("server started", slog.String("event.name", "app.start"), slog.String("server.port", conf.Server.Port))

	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
	}

	slog.Info("server stopping", slog.String("event.name", "app.stop"))
	shutdownCtx, cancel := context.WithTimeout(context.Background(), serverShutdownTimeout)
	defer cancel()
	if err := server.Shutdown(shutdownCtx); err != nil {
		return fmt.Errorf("shut down server: %w", err)
	}
	slog.Info("server stopped", slog.String("event.name", "app.stop"))
	return nil
}

func logFailure(message string, err error) {
	slog.Error(message, slog.String("event.name", "exception"), slog.String("exception.message", err.Error()))
}

const (
	serviceName = "lean-canvas-api"
	basePath    = "/api/v1"
)

func newRouter(authStore auth.Store, canvasStore canvas.Store, ratelimitStore ratelimit.Store, idGenerator auth.IDGenerator, hasher auth.PasswordHasher, verifier auth.HumanVerifier, mailer auth.Mailer, params rest.URLParams, database rest.Pinger) http.Handler {
	authenticate := middleware.NewAuthenticator(auth.NewVerifySessionUseCase(authStore), rest.WriteErrorMessage, rest.WriteInternalError)
	routePattern := chi.RoutePattern{BasePath: basePath}
	userRateLimiter := middleware.NewRateLimiter(ratelimit.NewConsumeByUserUseCase(ratelimitStore), middleware.UserID, routePattern.Get, rest.WriteErrorMessage, rest.WriteInternalError)

	requestSignup := rest.NewRequestSignupHandler(auth.NewRequestSignupUseCase(authStore, verifier, mailer))
	verifySignup := rest.NewVerifySignupHandler(auth.NewVerifySignupUseCase(authStore))
	completeSignup := rest.NewCompleteSignupHandler(auth.NewCompleteSignupUseCase(authStore, idGenerator, hasher))
	login := rest.NewLoginHandler(auth.NewLoginUseCase(authStore, idGenerator, hasher, verifier))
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
		r.Post("/signup", requestSignup.Handle)
		r.Post("/signup:verify", verifySignup.Handle)
		r.Post("/signup:complete", completeSignup.Handle)
		r.Post("/login", login.Handle)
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
