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
	Title  string         `json:"title" example:"My idea"`
	Frame  string         `json:"frame" example:"walnut" enums:"walnut,gold,oak" validate:"required"`
	Blocks *BlocksRequest `json:"blocks" validate:"required"`
}

type CanvasResponse struct {
	ID           string         `json:"id" example:"01ARZ3NDEKTSV4RRFFQ69G5FAV" validate:"required"`
	Title        string         `json:"title" example:"My idea" validate:"required"`
	Frame        string         `json:"frame" example:"walnut" enums:"walnut,gold,oak" validate:"required"`
	Blocks       BlocksResponse `json:"blocks" validate:"required"`
	CreatedAt    time.Time      `json:"createdAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
	UpdatedAt    time.Time      `json:"updatedAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
	LastOpenedAt time.Time      `json:"lastOpenedAt" example:"2026-12-27T19:00:00+09:00" validate:"required"`
}

func decodeCanvas(w http.ResponseWriter, r *http.Request) (CanvasRequest, bool) {
	var req CanvasRequest
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxCanvasBodyBytes))
	// A misspelled block would otherwise be ignored, and the replacement would erase its content.
	decoder.DisallowUnknownFields()
	// A request without blocks would otherwise erase every block.
	if err := decoder.Decode(&req); err != nil || req.Blocks == nil {
		WriteError(w, http.StatusBadRequest, "invalid request body")
		return CanvasRequest{}, false
	}
	return req, true
}

func writeCanvas(w http.ResponseWriter, status int, c canvas.Canvas) {
	writeJSON(w, status, CanvasResponse{
		ID:           c.ID,
		Title:        c.Title,
		Frame:        string(c.Frame),
		Blocks:       BlocksResponse(c.Blocks),
		CreatedAt:    c.CreatedAt,
		UpdatedAt:    c.UpdatedAt,
		LastOpenedAt: c.LastOpenedAt,
	})
}

func writeCanvasError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, canvas.ErrInvalidFrame):
		WriteError(w, http.StatusBadRequest, err.Error())
	case errors.Is(err, canvas.ErrCanvasNotFound),
		errors.Is(err, canvas.ErrRevisionNotFound):
		WriteError(w, http.StatusNotFound, err.Error())
	default:
		WriteInternalError(w, err)
	}
}
