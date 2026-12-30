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
	Execute(ctx context.Context, subject, endpoint string) (time.Duration, error)
}

type RateLimiter struct {
	useCase            consumeUseCase
	subject            func(r *http.Request) string
	writeError         func(w http.ResponseWriter, status int, message string)
	writeInternalError func(w http.ResponseWriter, err error)
}

func NewRateLimiter(
	useCase consumeUseCase,
	subject func(r *http.Request) string,
	writeError func(w http.ResponseWriter, status int, message string),
	writeInternalError func(w http.ResponseWriter, err error),
) *RateLimiter {
	return &RateLimiter{useCase: useCase, subject: subject, writeError: writeError, writeInternalError: writeInternalError}
}

// Limit counts the requests of each subject. With UserID as the subject, it goes behind the Authenticator.
func (l *RateLimiter) Limit(endpoint string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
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
}
