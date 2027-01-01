package rest

import (
	"encoding/json"
	"errors"
	"net/http"
	"time"

	"github.com/Najah7/lean-canvas/backend/internal/canvas"
)

const maxCanvasBodyBytes = 64 << 10

type CanvasRequest struct {
	Title string `json:"title" example:"My idea"`
	// Left out, it is lean. It cannot be changed afterwards.
	Kind   string         `json:"kind,omitempty" example:"lean" enums:"lean,business"`
	Frame  string         `json:"frame" example:"walnut" enums:"walnut,gold,oak" validate:"required"`
	Blocks *BlocksRequest `json:"blocks" validate:"required"`
}

type CanvasResponse struct {
	ID           string         `json:"id" example:"01ARZ3NDEKTSV4RRFFQ69G5FAV" validate:"required"`
	Title        string         `json:"title" example:"My idea" validate:"required"`
	Kind         string         `json:"kind" example:"lean" enums:"lean,business" validate:"required"`
	Frame        string         `json:"frame" example:"walnut" enums:"walnut,gold,oak" validate:"required"`
	Blocks       BlocksResponse `json:"blocks" validate:"required"`
	CreatedAt    time.Time      `json:"createdAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
	UpdatedAt    time.Time      `json:"updatedAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
	LastOpenedAt time.Time      `json:"lastOpenedAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
	// Left out while the canvas is not shared.
	ShareToken string `json:"shareToken,omitempty"`
}

func decodeCanvasBody(w http.ResponseWriter, r *http.Request, dst any) error {
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxCanvasBodyBytes))
	// A misspelled block would otherwise be ignored, and what was written in it lost.
	decoder.DisallowUnknownFields()
	return decoder.Decode(dst)
}

func decodeCanvas(w http.ResponseWriter, r *http.Request) (CanvasRequest, bool) {
	var req CanvasRequest
	// A request without blocks is more likely a mistake than an empty canvas.
	if err := decodeCanvasBody(w, r, &req); err != nil || req.Blocks == nil {
		WriteErrorMessage(w, http.StatusBadRequest, "invalid request body")
		return CanvasRequest{}, false
	}
	return req, true
}

func writeCanvas(w http.ResponseWriter, status int, c canvas.Canvas) {
	writeJSON(w, status, CanvasResponse{
		ID:           c.ID,
		Title:        c.Title,
		Kind:         string(c.Kind),
		Frame:        string(c.Frame),
		Blocks:       BlocksResponse(c.Blocks),
		CreatedAt:    c.CreatedAt,
		UpdatedAt:    c.UpdatedAt,
		LastOpenedAt: c.LastOpenedAt,
		ShareToken:   c.ShareToken,
	})
}

func writeCanvasError(w http.ResponseWriter, r *http.Request, err error) {
	switch {
	case errors.Is(err, canvas.ErrInvalidFrame),
		errors.Is(err, canvas.ErrInvalidKind),
		errors.Is(err, canvas.ErrBlockNotOfKind),
		errors.Is(err, canvas.ErrTitleTooLong),
		errors.Is(err, canvas.ErrBlockTooLong),
		errors.Is(err, canvas.ErrSubFieldTooLong),
		errors.Is(err, canvas.ErrInvalidSort),
		errors.Is(err, canvas.ErrInvalidPageSize),
		errors.Is(err, canvas.ErrInvalidPageToken):
		WriteErrorMessage(w, http.StatusBadRequest, err.Error())
	case errors.Is(err, canvas.ErrCanvasNotFound),
		errors.Is(err, canvas.ErrRevisionNotFound):
		WriteErrorMessage(w, http.StatusNotFound, err.Error())
	default:
		WriteInternalError(w, r, err)
	}
}
