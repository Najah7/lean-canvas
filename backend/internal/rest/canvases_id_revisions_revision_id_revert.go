package rest

import (
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/canvas"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type RevertCanvasHandler struct {
	useCase *canvas.RevertCanvasUseCase
	params  URLParams
}

func NewRevertCanvasHandler(useCase *canvas.RevertCanvasUseCase, params URLParams) *RevertCanvasHandler {
	return &RevertCanvasHandler{useCase: useCase, params: params}
}

// @Summary      Revert a canvas to a revision
// @Description  Writes the revision back to the canvas and adds the result as the newest revision. The content before it is kept as a revision
// @Tags         canvas
// @Produce      json
// @Param        canvas_id  path  string  true  "Canvas ID"
// @Param        revision_id  path  string  true  "Revision ID"
// @Success      204
// @Failure      401  {object}  ErrorResponse
// @Failure      404  {object}  ErrorResponse
// @Failure      429  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /canvases/{canvas_id}/revisions/{revision_id}:revert [post]
func (h *RevertCanvasHandler) Handle(w http.ResponseWriter, r *http.Request) {
	err := h.useCase.Execute(r.Context(), middleware.UserID(r), h.params.Get(r, "canvasID"), h.params.Get(r, "revisionID"))
	if err != nil {
		writeCanvasError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
