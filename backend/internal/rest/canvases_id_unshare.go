package rest

import (
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/canvas"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type UnshareCanvasHandler struct {
	useCase *canvas.UnshareCanvasUseCase
	params  URLParams
}

func NewUnshareCanvasHandler(useCase *canvas.UnshareCanvasUseCase, params URLParams) *UnshareCanvasHandler {
	return &UnshareCanvasHandler{useCase: useCase, params: params}
}

// @Summary      Stop sharing a canvas
// @Description  Discards the token, so that links handed out stop working
// @Tags         canvas
// @Produce      json
// @Param        canvas_id  path  string  true  "Canvas ID"
// @Success      204
// @Failure      401  {object}  ErrorResponse
// @Failure      404  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /canvases/{canvas_id}:unshare [post]
func (h *UnshareCanvasHandler) Handle(w http.ResponseWriter, r *http.Request) {
	if err := h.useCase.Execute(r.Context(), middleware.UserID(r), h.params.Get(r, "canvasID")); err != nil {
		writeCanvasError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
