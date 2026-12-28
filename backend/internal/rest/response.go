package rest

import (
	"encoding/json"
	"log"
	"net/http"
)

type ErrorResponse struct {
	Error string `json:"error" example:"invalid email or password" validate:"required"`
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, ErrorResponse{Error: message})
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		log.Printf("write response: %v", err)
	}
}

// The cause is only logged, so that internal details do not reach the client.
func writeInternalError(w http.ResponseWriter, err error) {
	log.Printf("rest: %v", err)
	writeError(w, http.StatusInternalServerError, "internal server error")
}
