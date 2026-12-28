package rest

import (
	"errors"
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
)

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
// @Param        request  body  CredentialsRequest  true  "Credentials"
// @Success      201  {object}  SessionResponse
// @Failure      400  {object}  ErrorResponse
// @Failure      409  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /signup [post]
func (h *SignupHandler) Handle(w http.ResponseWriter, r *http.Request) {
	req, ok := decodeCredentials(w, r)
	if !ok {
		return
	}

	session, err := h.useCase.Execute(r.Context(), req.Email, req.Password)
	switch {
	case errors.Is(err, auth.ErrInvalidEmailSyntax),
		errors.Is(err, auth.ErrEmailContainsDisplayName),
		errors.Is(err, auth.ErrEmptyPassword),
		errors.Is(err, auth.ErrShortPassword):
		writeError(w, http.StatusBadRequest, err.Error())
	case errors.Is(err, auth.ErrEmailAlreadyExists):
		writeError(w, http.StatusConflict, err.Error())
	case err != nil:
		writeInternalError(w, err)
	default:
		writeSession(w, http.StatusCreated, session)
	}
}
