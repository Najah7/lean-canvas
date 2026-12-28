package rest_test

import (
	"net/http"
	"testing"
)

func TestLogin(t *testing.T) {
	tests := []struct {
		name   string
		input  string
		output response
	}{
		{
			name:  "logged in",
			input: `{"email":"registered@example.com","password":"password123"}`,
			output: response{
				status: http.StatusOK,
				body:   `{"user_id":"<ulid>","expires_at":"<time>"}`,
				cookie: sessionIssued,
			},
		},
		{
			name:  "malformed body",
			input: `{`,
			output: response{
				status: http.StatusBadRequest,
				body:   `{"error":"invalid request body"}`,
			},
		},
		{
			name:  "wrong password",
			input: `{"email":"registered@example.com","password":"wrongpassword"}`,
			output: response{
				status: http.StatusUnauthorized,
				body:   `{"error":"invalid email or password"}`,
			},
		},
		{
			name:  "unknown email",
			input: `{"email":"unknown@example.com","password":"password123"}`,
			output: response{
				status: http.StatusUnauthorized,
				body:   `{"error":"invalid email or password"}`,
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := newServer(t)
			send(t, sut, http.MethodPost, "/api/v1/signup", `{"email":"registered@example.com","password":"password123"}`)

			// Act
			res, body := send(t, sut, http.MethodPost, "/api/v1/login", tt.input)

			// Assert
			assertResponse(t, res, body, tt.output)
		})
	}
}
