package rest

import (
	"net/http"
	"time"

	"github.com/Najah7/lean-canvas/backend/internal/canvas"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type RevisionSummaryResponse struct {
	ID        string    `json:"id" example:"01ARZ3NDEKTSV4RRFFQ69G5FAV" validate:"required"`
	CreatedAt time.Time `json:"created_at" example:"2026-12-27T19:00:00+09:00" validate:"required"`
}

type RevisionListResponse struct {
	Revisions []RevisionSummaryResponse `json:"revisions" validate:"required"`
}

type ListRevisionsHandler struct {
	useCase *canvas.ListRevisionsUseCase
	params  URLParams
}

func NewListRevisionsHandler(useCase *canvas.ListRevisionsUseCase, params URLParams) *ListRevisionsHandler {
	return &ListRevisionsHandler{useCase: useCase, params: params}
}

// @Summary      List revisions
// @Description  Returns the revisions of a canvas, newest first
// @Tags         canvas
// @Accept       json
// @Produce      json
// @Param        canvas_id  path  string  true  "Canvas ID"
// @Success      200  {object}  RevisionListResponse
// @Failure      401  {object}  ErrorResponse
// @Failure      404  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /canvases/{canvas_id}/revisions [get]
func (h *ListRevisionsHandler) Handle(w http.ResponseWriter, r *http.Request) {
	summaries, err := h.useCase.Execute(r.Context(), middleware.UserID(r), h.params.Get(r, "canvasID"))
	if err != nil {
		writeCanvasError(w, err)
		return
	}

	res := RevisionListResponse{Revisions: make([]RevisionSummaryResponse, 0, len(summaries))}
	for _, s := range summaries {
		res.Revisions = append(res.Revisions, RevisionSummaryResponse{ID: s.ID, CreatedAt: s.CreatedAt})
	}
	writeJSON(w, http.StatusOK, res)
}
