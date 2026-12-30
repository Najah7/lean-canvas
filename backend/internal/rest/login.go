package rest

import (
	"errors"
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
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
// @Failure      429  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /login [post]
func (h *LoginHandler) Handle(w http.ResponseWriter, r *http.Request) {
	req, ok := decodeCredentials(w, r)
	if !ok {
		return
	}

	session, err := h.useCase.Execute(r.Context(), req.Email, req.Password)
	switch {
	case errors.Is(err, auth.ErrInvalidCredentials):
		WriteError(w, http.StatusUnauthorized, err.Error())
	case err != nil:
		WriteInternalError(w, err)
	default:
		writeSession(w, http.StatusOK, session)
	}
}
