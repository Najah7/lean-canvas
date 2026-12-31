package middleware

import (
	"context"
	"errors"
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
)

const SessionCookieName = "session_id"

type userIDKey struct{}

type Authenticator struct {
	useCase            *auth.VerifySessionUseCase
	writeErrorMessage  func(w http.ResponseWriter, status int, message string)
	writeInternalError func(w http.ResponseWriter, r *http.Request, err error)
}

// The error writers are passed in, because importing rest for them would be a cycle.
func NewAuthenticator(
	useCase *auth.VerifySessionUseCase,
	writeErrorMessage func(w http.ResponseWriter, status int, message string),
	writeInternalError func(w http.ResponseWriter, r *http.Request, err error),
) *Authenticator {
	return &Authenticator{useCase: useCase, writeErrorMessage: writeErrorMessage, writeInternalError: writeInternalError}
}

func (a *Authenticator) Middleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		cookie, err := r.Cookie(SessionCookieName)
		if err != nil {
			a.writeErrorMessage(w, http.StatusUnauthorized, auth.ErrInvalidSession.Error())
			return
		}
		session, err := a.useCase.Execute(r.Context(), cookie.Value)
		switch {
		case errors.Is(err, auth.ErrInvalidSession):
			a.writeErrorMessage(w, http.StatusUnauthorized, auth.ErrInvalidSession.Error())
		case err != nil:
			a.writeInternalError(w, r, err)
		default:
			recordUserID(r.Context(), session.UserID)
			next.ServeHTTP(w, r.WithContext(context.WithValue(r.Context(), userIDKey{}, session.UserID)))
		}
	})
}

// Only handlers behind Middleware may call this.
func UserID(r *http.Request) string {
	id, _ := r.Context().Value(userIDKey{}).(string)
	return id
}
