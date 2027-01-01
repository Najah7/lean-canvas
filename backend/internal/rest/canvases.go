package rest

import (
	"net/http"
	"net/url"
	"strconv"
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
// @Failure      429  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /canvases [post]
func (h *CreateCanvasHandler) Handle(w http.ResponseWriter, r *http.Request) {
	req, ok := decodeCanvas(w, r)
	if !ok {
		return
	}

	created, err := h.useCase.Execute(r.Context(), middleware.UserID(r), req.Title, req.Kind, req.Frame, canvas.Blocks(*req.Blocks))
	if err != nil {
		writeCanvasError(w, r, err)
		return
	}
	writeCanvas(w, http.StatusCreated, created)
}

type CanvasSummaryResponse struct {
	Blocks       BlocksResponse `json:"blocks" validate:"required"`
	LastOpenedAt time.Time      `json:"lastOpenedAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
	ID           string         `json:"id" example:"01ARZ3NDEKTSV4RRFFQ69G5FAV" validate:"required"`
	Title        string         `json:"title" example:"My idea" validate:"required"`
	Kind         string         `json:"kind" example:"lean" enums:"lean,business" validate:"required"`
	Frame        string         `json:"frame" example:"walnut" enums:"walnut,gold,oak" validate:"required"`
	CreatedAt    time.Time      `json:"createdAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
	UpdatedAt    time.Time      `json:"updatedAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
}

type CanvasListResponse struct {
	Canvases []CanvasSummaryResponse `json:"canvases" validate:"required"`
	// Left out on the last page.
	NextPageToken string `json:"nextPageToken,omitempty"`
}

type ListCanvasesHandler struct {
	useCase *canvas.ListCanvasesUseCase
}

func NewListCanvasesHandler(useCase *canvas.ListCanvasesUseCase) *ListCanvasesHandler {
	return &ListCanvasesHandler{useCase: useCase}
}

// @Summary      List canvases
// @Description  Returns the canvases of the user a page at a time. Pass nextPageToken back as pageToken, with the same sort and q, to read the next page
// @Tags         canvas
// @Accept       json
// @Produce      json
// @Param        sort       query  string  false  "Order: last opened first, or by name with blank titles last"  Enums(opened, name)  default(opened)
// @Param        q          query  string  false  "Part of the title, ignoring case"
// @Param        limit      query  int     false  "Canvases in a page"  default(24)  minimum(1)  maximum(100)
// @Param        pageToken  query  string  false  "nextPageToken of the previous page"
// @Success      200  {object}  CanvasListResponse
// @Failure      400  {object}  ErrorResponse
// @Failure      401  {object}  ErrorResponse
// @Failure      500  {object}  ErrorResponse
// @Router       /canvases [get]
func (h *ListCanvasesHandler) Handle(w http.ResponseWriter, r *http.Request) {
	query, err := listQuery(r.URL.Query())
	if err != nil {
		writeCanvasError(w, r, err)
		return
	}

	page, err := h.useCase.Execute(r.Context(), middleware.UserID(r), query)
	if err != nil {
		writeCanvasError(w, r, err)
		return
	}

	res := CanvasListResponse{Canvases: make([]CanvasSummaryResponse, 0, len(page.Canvases)), NextPageToken: encodePageToken(page.Next)}
	for _, s := range page.Canvases {
		res.Canvases = append(res.Canvases, CanvasSummaryResponse{ID: s.ID, Title: s.Title, Kind: s.Kind, Frame: s.Frame, CreatedAt: s.CreatedAt, UpdatedAt: s.UpdatedAt, Blocks: BlocksResponse(s.Blocks), LastOpenedAt: s.LastOpenedAt})
	}
	writeJSON(w, http.StatusOK, res)
}

func listQuery(values url.Values) (canvas.ListQuery, error) {
	cursor, err := decodePageToken(values.Get("pageToken"))
	if err != nil {
		return canvas.ListQuery{}, err
	}
	limit := canvas.DefaultPageSize
	if value := values.Get("limit"); value != "" {
		limit, err = strconv.Atoi(value)
		if err != nil {
			return canvas.ListQuery{}, canvas.ErrInvalidPageSize
		}
	}
	return canvas.NewListQuery(values.Get("sort"), values.Get("q"), cursor, limit)
}
