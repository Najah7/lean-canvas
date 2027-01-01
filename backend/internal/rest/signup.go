package rest

import (
	"errors"
	"math"
	"net/http"
	"strconv"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type SignupRequest struct {
	Email string `json:"email" example:"user@example.com" validate:"required"`
	// The token of the Turnstile widget. Required where the server verifies it.
	TurnstileToken string `json:"turnstileToken,omitempty"`
}

type RequestSignupHandler struct {
	useCase *auth.RequestSignupUseCase
}

func NewRequestSignupHandler(useCase *auth.RequestSignupUseCase) *RequestSignupHandler {
	return &RequestSignupHandler{useCase: useCase}
}

// @Summary      Request a signup
// @Description  Mails the link that completes the signup. The response is the same for a registered email, which gets a notice instead
// @Tags         auth
// @Accept       json
// @Produce      json
// @Param        request  body  SignupRequest  true  "Email to sign up with"
// @Success      202
// @Failure      400  {object}  ErrorResponse
// @Failure      403  {object}  ErrorResponse
// @Failure      429  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /signup [post]
func (h *RequestSignupHandler) Handle(w http.ResponseWriter, r *http.Request) {
	var req SignupRequest
	if !decodeBody(w, r, &req) {
		return
	}

	retryAfter, err := h.useCase.Execute(r.Context(), req.Email, req.TurnstileToken)
	switch {
	case errors.Is(err, auth.ErrInvalidEmailSyntax),
		errors.Is(err, auth.ErrEmailContainsDisplayName),
		errors.Is(err, auth.ErrEmailTooLong):
		middleware.LogAuthFailure(r.Context(), "auth.signup_request", "", err)
		WriteErrorMessage(w, http.StatusBadRequest, err.Error())
	case errors.Is(err, auth.ErrNotHuman):
		middleware.LogAuthFailure(r.Context(), "auth.signup_request", "", err)
		WriteErrorMessage(w, http.StatusForbidden, err.Error())
	case errors.Is(err, auth.ErrSignupTooSoon):
		middleware.LogAuthFailure(r.Context(), "auth.signup_request", "", err)
		w.Header().Set("Retry-After", strconv.Itoa(int(math.Ceil(retryAfter.Seconds()))))
		WriteErrorMessage(w, http.StatusTooManyRequests, err.Error())
	case err != nil:
		WriteInternalError(w, r, err)
	default:
		middleware.LogAuthSuccess(r.Context(), "auth.signup_request", "")
		w.WriteHeader(http.StatusAccepted)
	}
}
