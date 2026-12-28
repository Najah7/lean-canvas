package rest_test

import (
	"net/http"
	"testing"
)

func TestSignup(t *testing.T) {
	tests := []struct {
		name   string
		input  string
		output response
	}{
		{
			name:  "created",
			input: `{"email":"new@example.com","password":"password123"}`,
			output: response{
				status: http.StatusCreated,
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
			name:  "invalid email",
			input: `{"email":"example.com","password":"password123"}`,
			output: response{
				status: http.StatusBadRequest,
				body:   `{"error":"invalid email syntax"}`,
			},
		},
		{
			name:  "short password",
			input: `{"email":"new@example.com","password":"short"}`,
			output: response{
				status: http.StatusBadRequest,
				body:   `{"error":"password must be at least 8 characters long"}`,
			},
		},
		{
			name:  "email already exists",
			input: `{"email":"registered@example.com","password":"password123"}`,
			output: response{
				status: http.StatusConflict,
				body:   `{"error":"email already exists"}`,
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := newServer(t)
			send(t, sut, http.MethodPost, "/api/v1/signup", `{"email":"registered@example.com","password":"password123"}`)

			// Act
			res, body := send(t, sut, http.MethodPost, "/api/v1/signup", tt.input)

			// Assert
			assertResponse(t, res, body, tt.output)
		})
	}
}
