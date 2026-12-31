package rest

import (
	"net/http"
	"time"

	"github.com/Najah7/lean-canvas/backend/internal/canvas"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type RevisionResponse struct {
	ID         string         `json:"id" example:"01ARZ3NDEKTSV4RRFFQ69G5FAV" validate:"required"`
	RevisionID string         `json:"revisionId" example:"01ARZ3NDEKTSV4RRFFQ69G5FAV" validate:"required"`
	Title      string         `json:"title" example:"My idea" validate:"required"`
	Frame      string         `json:"frame" example:"walnut" enums:"walnut,gold,oak" validate:"required"`
	Blocks     BlocksResponse `json:"blocks" validate:"required"`
	CreatedAt  time.Time      `json:"createdAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
}

type GetRevisionHandler struct {
	useCase *canvas.GetRevisionUseCase
	params  URLParams
}

func NewGetRevisionHandler(useCase *canvas.GetRevisionUseCase, params URLParams) *GetRevisionHandler {
	return &GetRevisionHandler{useCase: useCase, params: params}
}

// No swag annotations, because swag cannot parse a route containing "@". GetCanvasHandler describes it instead.
func (h *GetRevisionHandler) Handle(w http.ResponseWriter, r *http.Request) {
	revision, err := h.useCase.Execute(r.Context(), middleware.UserID(r), h.params.Get(r, "canvasID"), h.params.Get(r, "revisionID"))
	if err != nil {
		writeCanvasError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, RevisionResponse{
		ID:         revision.CanvasID,
		RevisionID: revision.ID,
		Title:      revision.Title,
		Frame:      string(revision.Frame),
		Blocks:     BlocksResponse(revision.Blocks),
		CreatedAt:  revision.CreatedAt,
	})
}
