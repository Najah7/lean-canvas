package rest

import (
	"net/http"
	"time"

	"github.com/Najah7/lean-canvas/backend/internal/canvas"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type CreateCanvasHandler struct {
	useCase *canvas.CreateCanvasUseCase
}

func NewCreateCanvasHandler(useCase *canvas.CreateCanvasUseCase) *CreateCanvasHandler {
	return &CreateCanvasHandler{useCase: useCase}
}

// @Summary      Create a canvas
// @Description  Creates a canvas and its first revision
// @Tags         canvas
// @Accept       json
// @Produce      json
// @Param        request  body  CanvasRequest  true  "Canvas"
// @Success      201  {object}  CanvasResponse
// @Failure      401  {object}  ErrorResponse
// @Failure      400  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /canvases [post]
func (h *CreateCanvasHandler) Handle(w http.ResponseWriter, r *http.Request) {
	req, ok := decodeCanvas(w, r)
	if !ok {
		return
	}

	created, err := h.useCase.Execute(r.Context(), middleware.UserID(r), req.Title, req.Frame, canvas.Blocks(*req.Blocks))
	if err != nil {
		writeCanvasError(w, err)
		return
	}
	writeCanvas(w, http.StatusCreated, created)
}

type CanvasSummaryResponse struct {
	Blocks       BlocksResponse `json:"blocks" validate:"required"`
	LastOpenedAt time.Time      `json:"lastOpenedAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
	ID           string         `json:"id" example:"01ARZ3NDEKTSV4RRFFQ69G5FAV" validate:"required"`
	Title        string         `json:"title" example:"My idea" validate:"required"`
	Frame        string         `json:"frame" example:"walnut" enums:"walnut,gold,oak" validate:"required"`
	CreatedAt    time.Time      `json:"createdAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
	UpdatedAt    time.Time      `json:"updatedAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
}

type CanvasListResponse struct {
	Canvases []CanvasSummaryResponse `json:"canvases" validate:"required"`
}

type ListCanvasesHandler struct {
	useCase *canvas.ListCanvasesUseCase
}

func NewListCanvasesHandler(useCase *canvas.ListCanvasesUseCase) *ListCanvasesHandler {
	return &ListCanvasesHandler{useCase: useCase}
}

// @Summary      List canvases
// @Description  Returns the canvases of the user, most recently opened first
// @Tags         canvas
// @Accept       json
// @Produce      json
// @Success      200  {object}  CanvasListResponse
// @Failure      401  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /canvases [get]
func (h *ListCanvasesHandler) Handle(w http.ResponseWriter, r *http.Request) {
	summaries, err := h.useCase.Execute(r.Context(), middleware.UserID(r))
	if err != nil {
		writeCanvasError(w, err)
		return
	}

	res := CanvasListResponse{Canvases: make([]CanvasSummaryResponse, 0, len(summaries))}
	for _, s := range summaries {
		res.Canvases = append(res.Canvases, CanvasSummaryResponse{ID: s.ID, Title: s.Title, Frame: s.Frame, CreatedAt: s.CreatedAt, UpdatedAt: s.UpdatedAt, Blocks: BlocksResponse(s.Blocks), LastOpenedAt: s.LastOpenedAt})
	}
	writeJSON(w, http.StatusOK, res)
}
