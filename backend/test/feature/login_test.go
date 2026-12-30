package feature_test

import (
	"net/http"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestLogin(t *testing.T) {
	tests := []struct {
		name   string
		input  string
		output testutil.Response
	}{
		{
			name:  "logged in",
			input: `{"email":"registered@example.com","password":"password123"}`,
			output: testutil.Response{
				Status: http.StatusOK,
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
			name:  "wrong password",
			input: `{"email":"registered@example.com","password":"wrongpassword"}`,
			output: testutil.Response{
				Status: http.StatusUnauthorized,
				Body:   `{"error":"invalid email or password"}`,
			},
		},
		{
			name:  "unknown email",
			input: `{"email":"unknown@example.com","password":"password123"}`,
			output: testutil.Response{
				Status: http.StatusUnauthorized,
				Body:   `{"error":"invalid email or password"}`,
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := testutil.NewServer(t)
			testutil.Send(t, sut, http.MethodPost, "/api/v1/signup", `{"email":"registered@example.com","password":"password123","displayName":"Alice"}`)

			// Act
			res, body := testutil.Send(t, sut, http.MethodPost, "/api/v1/login", tt.input)

			// Assert
			testutil.AssertResponse(t, res, body, tt.output)
		})
	}
}

func TestLoginRatelimit(t *testing.T) {
	// Arrange
	sut := testutil.NewServer(t)
	testutil.SeedExceededIPRatelimitTestData(t)
	output := testutil.Response{Status: http.StatusTooManyRequests, Body: `{"error": "too many requests"}`}

	// Act
	res, body := testutil.Send(t, sut, http.MethodPost, "/api/v1/login", `{}`)

	// Assert
	testutil.AssertResponse(t, res, body, output)
}
