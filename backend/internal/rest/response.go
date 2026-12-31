package rest

import (
	"encoding/json"
	"log/slog"
	"net/http"
)

type ErrorResponse struct {
	Error string `json:"error" example:"invalid email or password" validate:"required"`
}

func WriteErrorMessage(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, ErrorResponse{Error: message})
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		slog.Error("write response failed", slog.String("event.name", "exception"), slog.String("exception.message", err.Error()))
	}
}

// The cause is only logged, so that internal details do not reach the client.
func WriteInternalError(w http.ResponseWriter, r *http.Request, err error) {
	slog.ErrorContext(r.Context(), "internal server error", slog.String("event.name", "exception"), slog.String("exception.message", err.Error()))
	WriteErrorMessage(w, http.StatusInternalServerError, "internal server error")
}
