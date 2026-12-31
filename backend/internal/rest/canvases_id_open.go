package rest

import (
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/canvas"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type OpenCanvasHandler struct {
	useCase *canvas.OpenCanvasUseCase
	params  URLParams
}

func NewOpenCanvasHandler(useCase *canvas.OpenCanvasUseCase, params URLParams) *OpenCanvasHandler {
	return &OpenCanvasHandler{useCase: useCase, params: params}
}

// @Summary      Open a canvas
// @Description  Returns a canvas and records that it was opened
// @Tags         canvas
// @Produce      json
// @Param        canvas_id  path  string  true  "Canvas ID"
// @Success      200  {object}  CanvasResponse
// @Failure      401  {object}  ErrorResponse
// @Failure      404  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /canvases/{canvas_id}:open [post]
func (h *OpenCanvasHandler) Handle(w http.ResponseWriter, r *http.Request) {
	opened, err := h.useCase.Execute(r.Context(), middleware.UserID(r), h.params.Get(r, "canvasID"))
	if err != nil {
		writeCanvasError(w, r, err)
		return
	}
	writeCanvas(w, http.StatusOK, opened)
}
