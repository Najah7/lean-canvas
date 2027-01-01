package rest

import "net/http"

type CredentialsRequest struct {
	Email    string `json:"email" example:"user@example.com" validate:"required"`
	Password string `json:"password" example:"password123" validate:"required"`
	// The token of the Turnstile widget. Required where the server verifies it.
	TurnstileToken string `json:"turnstileToken,omitempty"`
}

func decodeCredentials(w http.ResponseWriter, r *http.Request) (CredentialsRequest, bool) {
	var req CredentialsRequest
	ok := decodeBody(w, r, &req)
	return req, ok
}
