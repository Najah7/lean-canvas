package rest

import (
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/canvas"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type ShareCanvasHandler struct {
	useCase *canvas.ShareCanvasUseCase
	params  URLParams
}

func NewShareCanvasHandler(useCase *canvas.ShareCanvasUseCase, params URLParams) *ShareCanvasHandler {
	return &ShareCanvasHandler{useCase: useCase, params: params}
}

// @Summary      Share a canvas
// @Description  Issues a token with which anyone can read the canvas. A shared canvas keeps its token
// @Tags         canvas
// @Produce      json
// @Param        canvas_id  path  string  true  "Canvas ID"
// @Success      200  {object}  CanvasResponse
// @Failure      401  {object}  ErrorResponse
// @Failure      404  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /canvases/{canvas_id}:share [post]
func (h *ShareCanvasHandler) Handle(w http.ResponseWriter, r *http.Request) {
	shared, err := h.useCase.Execute(r.Context(), middleware.UserID(r), h.params.Get(r, "canvasID"))
	if err != nil {
		writeCanvasError(w, r, err)
		return
	}
	writeCanvas(w, http.StatusOK, shared)
}
