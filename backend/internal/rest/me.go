package rest

import (
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type MeResponse struct {
	UserID      string `json:"userId" example:"01ARZ3NDEKTSV4RRFFQ69G5FAV" validate:"required"`
	Email       string `json:"email" example:"user@example.com" validate:"required"`
	DisplayName string `json:"displayName" example:"Alice" validate:"required"`
}

type GetMeHandler struct {
	useCase *auth.GetUserUseCase
}

func NewGetMeHandler(useCase *auth.GetUserUseCase) *GetMeHandler {
	return &GetMeHandler{useCase: useCase}
}

// @Summary      Current user
// @Description  Returns the user of the session
// @Tags         auth
// @Produce      json
// @Success      200  {object}  MeResponse
// @Failure      401  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /me [get]
func (h *GetMeHandler) Handle(w http.ResponseWriter, r *http.Request) {
	user, err := h.useCase.Execute(r.Context(), middleware.UserID(r))
	if err != nil {
		WriteInternalError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, MeResponse{
		UserID:      user.ID,
		Email:       string(user.Email),
		DisplayName: string(user.DisplayName),
	})
}
