package rest

import (
	"errors"
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type SignupRequest struct {
	Email       string `json:"email" example:"user@example.com" validate:"required"`
	Password    string `json:"password" example:"password123" validate:"required"`
	DisplayName string `json:"displayName" example:"Alice" validate:"required"`
	// The token of the Turnstile widget. Required where the server verifies it.
	TurnstileToken string `json:"turnstileToken,omitempty"`
}

type SignupHandler struct {
	useCase *auth.SignupUseCase
}

func NewSignupHandler(useCase *auth.SignupUseCase) *SignupHandler {
	return &SignupHandler{useCase: useCase}
}

// @Summary      Sign up
// @Description  Creates a user and sets the session cookie
// @Tags         auth
// @Accept       json
// @Produce      json
// @Param        request  body  SignupRequest  true  "New user"
// @Success      201  {object}  SessionResponse
// @Failure      400  {object}  ErrorResponse
// @Failure      403  {object}  ErrorResponse
// @Failure      409  {object}  ErrorResponse
// @Failure      429  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /signup [post]
func (h *SignupHandler) Handle(w http.ResponseWriter, r *http.Request) {
	var req SignupRequest
	if !decodeBody(w, r, &req) {
		return
	}

	session, err := h.useCase.Execute(r.Context(), req.Email, req.Password, req.DisplayName, req.TurnstileToken)
	switch {
	case errors.Is(err, auth.ErrInvalidEmailSyntax),
		errors.Is(err, auth.ErrEmailContainsDisplayName),
		errors.Is(err, auth.ErrEmptyPassword),
		errors.Is(err, auth.ErrShortPassword),
		errors.Is(err, auth.ErrEmptyDisplayName),
		errors.Is(err, auth.ErrEmailTooLong),
		errors.Is(err, auth.ErrDisplayNameTooLong):
		middleware.LogAuthFailure(r.Context(), "auth.signup", "", err)
		WriteErrorMessage(w, http.StatusBadRequest, err.Error())
	case errors.Is(err, auth.ErrNotHuman):
		middleware.LogAuthFailure(r.Context(), "auth.signup", "", err)
		WriteErrorMessage(w, http.StatusForbidden, err.Error())
	case errors.Is(err, auth.ErrEmailAlreadyExists):
		middleware.LogAuthFailure(r.Context(), "auth.signup", "", err)
		WriteErrorMessage(w, http.StatusConflict, err.Error())
	case err != nil:
		WriteInternalError(w, r, err)
	default:
		middleware.LogAuthSuccess(r.Context(), "auth.signup", session.UserID)
		writeSession(w, http.StatusCreated, session)
	}
}
