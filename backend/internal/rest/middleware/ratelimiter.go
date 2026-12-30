package middleware

import (
	"context"
	"errors"
	"math"
	"net/http"
	"strconv"
	"time"

	"github.com/Najah7/lean-canvas/backend/internal/ratelimit"
)

type consumeUseCase interface {
	Execute(ctx context.Context, subject string, endpoint ratelimit.Endpoint) (time.Duration, error)
}

type RateLimiter struct {
	useCase            consumeUseCase
	subject            func(r *http.Request) string
	path               func(r *http.Request) string
	writeError         func(w http.ResponseWriter, status int, message string)
	writeInternalError func(w http.ResponseWriter, err error)
}

func NewRateLimiter(
	useCase consumeUseCase,
	subject func(r *http.Request) string,
	path func(r *http.Request) string,
	writeError func(w http.ResponseWriter, status int, message string),
	writeInternalError func(w http.ResponseWriter, err error),
) *RateLimiter {
	return &RateLimiter{useCase: useCase, subject: subject, path: path, writeError: writeError, writeInternalError: writeInternalError}
}

// The endpoint is the route that matched, so Limit has to be given to With.
// With UserID as the subject, it goes behind the Authenticator.
func (l *RateLimiter) Limit(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		endpoint := ratelimit.Endpoint{Method: r.Method, Path: l.path(r)}
		retryAfter, err := l.useCase.Execute(r.Context(), l.subject(r), endpoint)
		switch {
		case errors.Is(err, ratelimit.ErrExceeded):
			w.Header().Set("Retry-After", strconv.Itoa(int(math.Ceil(retryAfter.Seconds()))))
			l.writeError(w, http.StatusTooManyRequests, ratelimit.ErrExceeded.Error())
		case err != nil:
			l.writeInternalError(w, err)
		default:
			next.ServeHTTP(w, r)
		}
	})
}
