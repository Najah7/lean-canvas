package rest

import (
	"net/http"
	"time"

	"github.com/Najah7/lean-canvas/backend/internal/canvas"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type RevisionListItemResponse struct {
	ID        string         `json:"id" example:"01ARZ3NDEKTSV4RRFFQ69G5FAV" validate:"required"`
	CreatedAt time.Time      `json:"createdAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
	Title     string         `json:"title" example:"My idea" validate:"required"`
	Frame     string         `json:"frame" example:"walnut" enums:"walnut,gold,oak" validate:"required"`
	Blocks    BlocksResponse `json:"blocks" validate:"required"`
	// Set on the revision a revert made.
	RestoredFrom *RevisionOriginResponse `json:"restoredFrom,omitempty"`
}

type RevisionOriginResponse struct {
	RevisionID string    `json:"revisionId" example:"01ARZ3NDEKTSV4RRFFQ69G5FAV" validate:"required"`
	CreatedAt  time.Time `json:"createdAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
}

type RevisionListResponse struct {
	Revisions []RevisionListItemResponse `json:"revisions" validate:"required"`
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
	revisions, err := h.useCase.Execute(r.Context(), middleware.UserID(r), h.params.Get(r, "canvasID"))
	if err != nil {
		writeCanvasError(w, r, err)
		return
	}

	res := RevisionListResponse{Revisions: make([]RevisionListItemResponse, 0, len(revisions))}
	for _, revision := range revisions {
		item := RevisionListItemResponse{
			ID:        revision.ID,
			CreatedAt: revision.CreatedAt,
			Blocks:    BlocksResponse(revision.Blocks),
			Title:     revision.Title,
			Frame:     string(revision.Frame),
		}
		if revision.RestoredFrom != nil {
			item.RestoredFrom = &RevisionOriginResponse{RevisionID: revision.RestoredFrom.ID, CreatedAt: revision.RestoredFrom.CreatedAt}
		}
		res.Revisions = append(res.Revisions, item)
	}
	writeJSON(w, http.StatusOK, res)
}
