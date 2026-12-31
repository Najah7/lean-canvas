package rest

import (
	"errors"
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type LogoutHandler struct {
	useCase *auth.LogoutUseCase
}

func NewLogoutHandler(useCase *auth.LogoutUseCase) *LogoutHandler {
	return &LogoutHandler{useCase: useCase}
}

// @Summary      Log out
// @Description  Deletes the session in the session cookie and clears the cookie
// @Tags         auth
// @Produce      json
// @Success      204
// @Failure      500  {object}  ErrorResponse
// @Router       /logout [post]
func (h *LogoutHandler) Handle(w http.ResponseWriter, r *http.Request) {
	if cookie, err := r.Cookie(middleware.SessionCookieName); err == nil {
		// An unknown session is already logged out, so it is not an error.
		err := h.useCase.Execute(r.Context(), cookie.Value)
		switch {
		case errors.Is(err, auth.ErrSessionNotFound):
		case err != nil:
			WriteInternalError(w, r, err)
			return
		default:
			middleware.LogAuthSuccess(r.Context(), "auth.logout", "")
		}
	}

	expired := sessionCookie("")
	expired.MaxAge = -1
	http.SetCookie(w, expired)
	w.WriteHeader(http.StatusNoContent)
}
