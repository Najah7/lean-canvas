package middleware

import (
	"context"
	"log/slog"
	"net/http"
	"time"
)

type requestUserKey struct{}

// Filled in by the Authenticator, whose context does not reach the middleware around it.
type requestUser struct {
	id string
}

func recordUserID(ctx context.Context, userID string) {
	if user, ok := ctx.Value(requestUserKey{}).(*requestUser); ok {
		user.id = userID
	}
}

type RequestLogger struct {
	route func(r *http.Request) string
}

func NewRequestLogger(route func(r *http.Request) string) *RequestLogger {
	return &RequestLogger{route: route}
}

// Bodies, cookies and query strings are never logged, as they carry passwords, emails and tokens.
func (l *RequestLogger) Middleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		slog.LogAttrs(r.Context(), slog.LevelInfo, "request received",
			slog.String("event.name", "http.request"),
			slog.String("http.request.method", r.Method),
			slog.String("url.path", r.URL.Path),
			slog.String("user_agent.original", r.UserAgent()),
			slog.Int64("http.request.body.size", r.ContentLength),
		)

		user := &requestUser{}
		r = r.WithContext(context.WithValue(r.Context(), requestUserKey{}, user))
		recorder := &responseRecorder{ResponseWriter: w}
		next.ServeHTTP(recorder, r)

		status := recorder.status
		if status == 0 {
			status = http.StatusOK
		}
		attrs := []slog.Attr{
			slog.String("event.name", "http.response"),
			slog.String("http.request.method", r.Method),
			slog.String("url.path", r.URL.Path),
			// Known only now that routing is over.
			slog.String("http.route", l.route(r)),
			slog.Int("http.response.status_code", status),
			slog.Int("http.response.body.size", recorder.size),
			slog.Float64("http.server.request.duration", time.Since(start).Seconds()),
		}
		if user.id != "" {
			attrs = append(attrs, slog.String("user.id", user.id))
		}
		slog.LogAttrs(r.Context(), slog.LevelInfo, "response sent", attrs...)
	})
}
