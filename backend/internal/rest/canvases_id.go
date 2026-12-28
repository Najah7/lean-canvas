package rest

import (
	"net/http"

	"github.com/Najah7/lean-canvas/backend/internal/canvas"
	"github.com/Najah7/lean-canvas/backend/internal/rest/middleware"
)

type GetCanvasHandler struct {
	useCase *canvas.GetCanvasUseCase
	params  URLParams
}

func NewGetCanvasHandler(useCase *canvas.GetCanvasUseCase, params URLParams) *GetCanvasHandler {
	return &GetCanvasHandler{useCase: useCase, params: params}
}

// @Summary      Get a canvas
// @Description  Returns the current content of a canvas. GET /canvases/{canvas_id}@{revision_id} returns its blocks at a revision, with revision_id and the creation time of the revision
// @Tags         canvas
// @Accept       json
// @Produce      json
// @Param        canvas_id  path  string  true  "Canvas ID"
// @Success      200  {object}  CanvasResponse
// @Failure      401  {object}  ErrorResponse
// @Failure      404  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /canvases/{canvas_id} [get]
func (h *GetCanvasHandler) Handle(w http.ResponseWriter, r *http.Request) {
	found, err := h.useCase.Execute(r.Context(), middleware.UserID(r), h.params.Get(r, "canvasID"))
	if err != nil {
		writeCanvasError(w, err)
		return
	}
	writeCanvas(w, http.StatusOK, found)
}

type UpdateCanvasHandler struct {
	useCase *canvas.UpdateCanvasUseCase
	params  URLParams
}

func NewUpdateCanvasHandler(useCase *canvas.UpdateCanvasUseCase, params URLParams) *UpdateCanvasHandler {
	return &UpdateCanvasHandler{useCase: useCase, params: params}
}

// @Summary      Update a canvas
// @Description  Replaces a canvas, and creates a revision when its blocks change
// @Tags         canvas
// @Accept       json
// @Produce      json
// @Param        canvas_id  path  string  true  "Canvas ID"
// @Param        request  body  CanvasRequest  true  "Canvas"
// @Success      200  {object}  CanvasResponse
// @Failure      401  {object}  ErrorResponse
// @Failure      400  {object}  ErrorResponse
// @Failure      404  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /canvases/{canvas_id} [put]
func (h *UpdateCanvasHandler) Handle(w http.ResponseWriter, r *http.Request) {
	req, ok := decodeCanvas(w, r)
	if !ok {
		return
	}

	updated, err := h.useCase.Execute(r.Context(), middleware.UserID(r), h.params.Get(r, "canvasID"), req.Title, req.Frame, canvas.Blocks(*req.Blocks))
	if err != nil {
		writeCanvasError(w, err)
		return
	}
	writeCanvas(w, http.StatusOK, updated)
}

type DeleteCanvasHandler struct {
	useCase *canvas.DeleteCanvasUseCase
	params  URLParams
}

func NewDeleteCanvasHandler(useCase *canvas.DeleteCanvasUseCase, params URLParams) *DeleteCanvasHandler {
	return &DeleteCanvasHandler{useCase: useCase, params: params}
}

// @Summary      Delete a canvas
// @Description  Deletes a canvas. It and its revisions can be brought back by restoring it
// @Tags         canvas
// @Accept       json
// @Produce      json
// @Param        canvas_id  path  string  true  "Canvas ID"
// @Success      204
// @Failure      401  {object}  ErrorResponse
// @Failure      404  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /canvases/{canvas_id} [delete]
func (h *DeleteCanvasHandler) Handle(w http.ResponseWriter, r *http.Request) {
	if err := h.useCase.Execute(r.Context(), middleware.UserID(r), h.params.Get(r, "canvasID")); err != nil {
		writeCanvasError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
