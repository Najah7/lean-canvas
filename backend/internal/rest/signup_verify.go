package rest

import (
	"errors"
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type VerifySignupRequest struct {
	Token string `json:"token" example:"q3J0b2tlbi1mcm9tLXRoZS1tYWlsLWxpbms" validate:"required"`
}

type VerifySignupResponse struct {
	Email string `json:"email" example:"user@example.com" validate:"required"`
}

type VerifySignupHandler struct {
	useCase *auth.VerifySignupUseCase
}

func NewVerifySignupHandler(useCase *auth.VerifySignupUseCase) *VerifySignupHandler {
	return &VerifySignupHandler{useCase: useCase}
}

// @Summary      Verify a signup token
// @Description  Returns the email that the token of the mail link proves. The token stays usable
// @Tags         auth
// @Accept       json
// @Produce      json
// @Param        request  body  VerifySignupRequest  true  "Token of the mail link"
// @Success      200  {object}  VerifySignupResponse
// @Failure      400  {object}  ErrorResponse
// @Failure      410  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /signup:verify [post]
func (h *VerifySignupHandler) Handle(w http.ResponseWriter, r *http.Request) {
	var req VerifySignupRequest
	if !decodeBody(w, r, &req) {
		return
	}

	email, err := h.useCase.Execute(r.Context(), req.Token)
	switch {
	case errors.Is(err, auth.ErrInvalidSignupToken):
		middleware.LogAuthFailure(r.Context(), "auth.signup_verify", "", err)
		WriteErrorMessage(w, http.StatusGone, err.Error())
	case err != nil:
		WriteInternalError(w, r, err)
	default:
		middleware.LogAuthSuccess(r.Context(), "auth.signup_verify", "")
		writeJSON(w, http.StatusOK, VerifySignupResponse{Email: string(email)})
	}
}
