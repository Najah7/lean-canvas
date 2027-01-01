package rest

import (
	"errors"
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type LoginHandler struct {
	useCase *auth.LoginUseCase
}

func NewLoginHandler(useCase *auth.LoginUseCase) *LoginHandler {
	return &LoginHandler{useCase: useCase}
}

// @Summary      Log in
// @Description  Verifies the credentials and sets the session cookie
// @Tags         auth
// @Accept       json
// @Produce      json
// @Param        request  body  CredentialsRequest  true  "Credentials"
// @Success      200  {object}  SessionResponse
// @Failure      400  {object}  ErrorResponse
// @Failure      401  {object}  ErrorResponse
// @Failure      403  {object}  ErrorResponse
// @Failure      429  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /login [post]
func (h *LoginHandler) Handle(w http.ResponseWriter, r *http.Request) {
	req, ok := decodeCredentials(w, r)
	if !ok {
		return
	}

	session, err := h.useCase.Execute(r.Context(), req.Email, req.Password, req.TurnstileToken)
	switch {
	case errors.Is(err, auth.ErrInvalidCredentials):
		middleware.LogAuthFailure(r.Context(), "auth.login", "", err)
		WriteErrorMessage(w, http.StatusUnauthorized, err.Error())
	case errors.Is(err, auth.ErrNotHuman):
		middleware.LogAuthFailure(r.Context(), "auth.login", "", err)
		WriteErrorMessage(w, http.StatusForbidden, err.Error())
	case err != nil:
		WriteInternalError(w, r, err)
	default:
		middleware.LogAuthSuccess(r.Context(), "auth.login", session.UserID)
		writeSession(w, http.StatusOK, session)
	}
}
