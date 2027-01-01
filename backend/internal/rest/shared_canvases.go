package rest

import (
	"net/http"
	"time"

	"github.com/Najah7/lean-canvas/backend/internal/canvas"
)

// Served without signing in, so it holds only what is shown.
type SharedCanvasResponse struct {
	ID        string         `json:"id" example:"01ARZ3NDEKTSV4RRFFQ69G5FAV" validate:"required"`
	Title     string         `json:"title" example:"My idea" validate:"required"`
	Kind      string         `json:"kind" example:"lean" enums:"lean,business" validate:"required"`
	Frame     string         `json:"frame" example:"walnut" enums:"walnut,gold,oak" validate:"required"`
	Blocks    BlocksResponse `json:"blocks" validate:"required"`
	UpdatedAt time.Time      `json:"updatedAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
}

type GetSharedCanvasHandler struct {
	useCase *canvas.GetSharedCanvasUseCase
}

func NewGetSharedCanvasHandler(useCase *canvas.GetSharedCanvasUseCase) *GetSharedCanvasHandler {
	return &GetSharedCanvasHandler{useCase: useCase}
}

// @Summary      Get a shared canvas
// @Description  Returns the current content of the canvas shared with the token, without signing in
// @Tags         canvas
// @Produce      json
// @Param        token  query  string  true  "Share token"
// @Success      200  {object}  SharedCanvasResponse
// @Failure      404  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /shared-canvases [get]
func (h *GetSharedCanvasHandler) Handle(w http.ResponseWriter, r *http.Request) {
	found, err := h.useCase.Execute(r.Context(), r.URL.Query().Get("token"))
	if err != nil {
		writeCanvasError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, SharedCanvasResponse{
		ID:        found.ID,
		Title:     found.Title,
		Kind:      string(found.Kind),
		Frame:     string(found.Frame),
		Blocks:    BlocksResponse(found.Blocks),
		UpdatedAt: found.UpdatedAt,
	})
}
