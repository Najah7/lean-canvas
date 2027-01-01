package feature_test

import (
	"net/http"
	"strings"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestCompleteSignup(t *testing.T) {
	tests := []struct {
		name   string
		input  string
		output testutil.Response
	}{
		{
			name:  "created",
			input: `{"token":"valid-token","password":"password123","displayName":"Bob"}`,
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
			name:  "short password",
			input: `{"token":"valid-token","password":"short","displayName":"Bob"}`,
			output: testutil.Response{
				Status: http.StatusBadRequest,
				Body:   `{"error":"password must be at least 8 characters long"}`,
			},
		},
		{
			name:  "display name too long",
			input: `{"token":"valid-token","password":"password123","displayName":"` + strings.Repeat("a", 51) + `"}`,
			output: testutil.Response{
				Status: http.StatusBadRequest,
				Body:   `{"error":"display name must be at most 50 characters long"}`,
			},
		},
		{
			name:  "email already exists",
			input: `{"token":"registered-token","password":"password123","displayName":"Bob"}`,
			output: testutil.Response{
				Status: http.StatusConflict,
				Body:   `{"error":"email already exists"}`,
			},
		},
		{
			name:  "expired token",
			input: `{"token":"expired-token","password":"password123","displayName":"Bob"}`,
			output: testutil.Response{
				Status: http.StatusGone,
				Body:   `{"error":"invalid or expired token"}`,
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := testutil.NewServer(t)
			testutil.SeedRegisteredUserTestData(t)
			testutil.SeedPendingSignupTestData(t)

			// Act
			res, body := testutil.Send(t, sut, http.MethodPost, "/api/v1/signup:complete", tt.input)

			// Assert
			testutil.AssertResponse(t, res, body, tt.output)
		})
	}
}

func TestCompleteSignupTwice(t *testing.T) {
	// Arrange
	sut := testutil.NewServer(t)
	testutil.SeedPendingSignupTestData(t)
	signup, _ := testutil.Send(t, sut, http.MethodPost, "/api/v1/signup:complete", `{"token":"valid-token","password":"password123","displayName":" Bob "}`)
	me, meBody := testutil.Send(t, sut, http.MethodGet, "/api/v1/me", "", signup.Cookies()...)

	// Act
	res, body := testutil.Send(t, sut, http.MethodPost, "/api/v1/signup:complete", `{"token":"valid-token","password":"password123","displayName":"Bob"}`)

	// Assert
	testutil.AssertResponse(t, me, meBody, testutil.Response{
		Status: http.StatusOK,
		Body:   `{"userId":"<ulid>","email":"new@example.com","displayName":"Bob"}`,
	})
	testutil.AssertResponse(t, res, body, testutil.Response{
		Status: http.StatusGone,
		Body:   `{"error":"invalid or expired token"}`,
	})
}
