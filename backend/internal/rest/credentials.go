package rest

import "net/http"

type CredentialsRequest struct {
	Email    string `json:"email" example:"user@example.com" validate:"required"`
	Password string `json:"password" example:"password123" validate:"required"`
}

func decodeCredentials(w http.ResponseWriter, r *http.Request) (CredentialsRequest, bool) {
	var req CredentialsRequest
	ok := decodeBody(w, r, &req)
	return req, ok
}
