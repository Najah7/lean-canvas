package feature_test

import (
	"net/http"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestSignup(t *testing.T) {
	tests := []struct {
		name   string
		input  string
		output testutil.Response
	}{
		{
			name:  "created",
			input: `{"email":"new@example.com","password":"password123","displayName":"Alice"}`,
			output: testutil.Response{
				Status: http.StatusCreated,
				Body:   `{"userId":"<ulid>","expiresAt":"<time>"}`,
				Cookie: testutil.SessionIssued,
			},
		},
		{
			name:  "malformed body",
			input: `{`,
			output: testutil.Response{
				Status: http.StatusBadRequest,
				Body:   `{"error":"invalid request body"}`,
			},
		},
		{
			name:  "invalid email",
			input: `{"email":"example.com","password":"password123","displayName":"Alice"}`,
			output: testutil.Response{
				Status: http.StatusBadRequest,
				Body:   `{"error":"invalid email syntax"}`,
			},
		},
		{
			name:  "short password",
			input: `{"email":"new@example.com","password":"short","displayName":"Alice"}`,
			output: testutil.Response{
				Status: http.StatusBadRequest,
				Body:   `{"error":"password must be at least 8 characters long"}`,
			},
		},
		{
			name:  "email already exists",
			input: `{"email":"registered@example.com","password":"password123","displayName":"Alice"}`,
			output: testutil.Response{
				Status: http.StatusConflict,
				Body:   `{"error":"email already exists"}`,
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := testutil.NewServer(t)
			testutil.Send(t, sut, http.MethodPost, "/api/v1/signup", `{"email":"registered@example.com","password":"password123","displayName":"Alice"}`)

			// Act
			res, body := testutil.Send(t, sut, http.MethodPost, "/api/v1/signup", tt.input)

			// Assert
			testutil.AssertResponse(t, res, body, tt.output)
		})
	}
}

func TestSignupRatelimit(t *testing.T) {
	// Arrange
	sut := testutil.NewServer(t)
	testutil.SeedExceededIPRatelimitTestData(t)
	output := testutil.Response{Status: http.StatusTooManyRequests, Body: `{"error": "too many requests"}`}

	// Act
	res, body := testutil.Send(t, sut, http.MethodPost, "/api/v1/signup", `{}`)

	// Assert
	testutil.AssertResponse(t, res, body, output)
}
