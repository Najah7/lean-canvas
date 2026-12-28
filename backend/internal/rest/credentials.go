package rest

import (
	"encoding/json"
	"net/http"
)

const maxBodyBytes = 4 << 10

type CredentialsRequest struct {
	Email    string `json:"email" example:"user@example.com" validate:"required"`
	Password string `json:"password" example:"password123" validate:"required"`
}

func decodeCredentials(w http.ResponseWriter, r *http.Request) (CredentialsRequest, bool) {
	var req CredentialsRequest
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBodyBytes)).Decode(&req); err != nil {
		WriteError(w, http.StatusBadRequest, "invalid request body")
		return CredentialsRequest{}, false
	}
	return req, true
}
