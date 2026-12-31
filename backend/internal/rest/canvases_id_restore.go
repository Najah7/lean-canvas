package rest

import (
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/canvas"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type RestoreCanvasHandler struct {
	useCase *canvas.RestoreCanvasUseCase
	params  URLParams
}

func NewRestoreCanvasHandler(useCase *canvas.RestoreCanvasUseCase, params URLParams) *RestoreCanvasHandler {
	return &RestoreCanvasHandler{useCase: useCase, params: params}
}

// @Summary      Restore a canvas
// @Description  Brings back a deleted canvas
// @Tags         canvas
// @Produce      json
// @Param        canvas_id  path  string  true  "Canvas ID"
// @Success      204
// @Failure      401  {object}  ErrorResponse
// @Failure      404  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /canvases/{canvas_id}:restore [post]
func (h *RestoreCanvasHandler) Handle(w http.ResponseWriter, r *http.Request) {
	if err := h.useCase.Execute(r.Context(), middleware.UserID(r), h.params.Get(r, "canvasID")); err != nil {
		writeCanvasError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
