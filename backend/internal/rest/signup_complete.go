package rest

import (
	"errors"
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type CompleteSignupRequest struct {
	Token       string `json:"token" example:"q3J0b2tlbi1mcm9tLXRoZS1tYWlsLWxpbms" validate:"required"`
	Password    string `json:"password" example:"password123" validate:"required"`
	DisplayName string `json:"displayName" example:"Alice" validate:"required"`
}

type CompleteSignupHandler struct {
	useCase *auth.CompleteSignupUseCase
}

func NewCompleteSignupHandler(useCase *auth.CompleteSignupUseCase) *CompleteSignupHandler {
	return &CompleteSignupHandler{useCase: useCase}
}

// @Summary      Complete a signup
// @Description  Creates the user of the token and sets the session cookie
// @Tags         auth
// @Accept       json
// @Produce      json
// @Param        request  body  CompleteSignupRequest  true  "New user"
// @Success      201  {object}  SessionResponse
// @Failure      400  {object}  ErrorResponse
// @Failure      409  {object}  ErrorResponse
// @Failure      410  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /signup:complete [post]
func (h *CompleteSignupHandler) Handle(w http.ResponseWriter, r *http.Request) {
	var req CompleteSignupRequest
	if !decodeBody(w, r, &req) {
		return
	}

	session, err := h.useCase.Execute(r.Context(), req.Token, req.Password, req.DisplayName)
	switch {
	case errors.Is(err, auth.ErrEmptyPassword),
		errors.Is(err, auth.ErrShortPassword),
		errors.Is(err, auth.ErrEmptyDisplayName),
		errors.Is(err, auth.ErrDisplayNameTooLong):
		middleware.LogAuthFailure(r.Context(), "auth.signup", "", err)
		WriteErrorMessage(w, http.StatusBadRequest, err.Error())
	case errors.Is(err, auth.ErrEmailAlreadyExists):
		middleware.LogAuthFailure(r.Context(), "auth.signup", "", err)
		WriteErrorMessage(w, http.StatusConflict, err.Error())
	case errors.Is(err, auth.ErrInvalidSignupToken):
		middleware.LogAuthFailure(r.Context(), "auth.signup", "", err)
		WriteErrorMessage(w, http.StatusGone, err.Error())
	case err != nil:
		WriteInternalError(w, r, err)
	default:
		middleware.LogAuthSuccess(r.Context(), "auth.signup", session.UserID)
		writeSession(w, http.StatusCreated, session)
	}
}
