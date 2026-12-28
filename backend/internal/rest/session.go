package rest

import (
	"net/http"
	"time"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

// The session ID is left out so that scripts cannot read it; it travels only in the HttpOnly cookie.
type SessionResponse struct {
	UserID    string    `json:"user_id" example:"01ARZ3NDEKTSV4RRFFQ69G5FAV" validate:"required"`
	ExpiresAt time.Time `json:"expires_at" example:"2026-12-27T19:00:00+09:00" validate:"required"`
}

// No Expires is set because the server extends sessions, and a fixed cookie lifetime would cut them off early.
func sessionCookie(value string) *http.Cookie {
	return &http.Cookie{
		Name:     middleware.SessionCookieName,
		Value:    value,
		Path:     "/",
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteLaxMode,
	}
}

func writeSession(w http.ResponseWriter, status int, session auth.Session) {
	http.SetCookie(w, sessionCookie(session.ID))
	writeJSON(w, status, SessionResponse{UserID: session.UserID, ExpiresAt: session.Expiry})
}
