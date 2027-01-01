package feature_test

import (
	"net/http"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestVerifySignup(t *testing.T) {
	tests := []struct {
		name   string
		input  string
		output testutil.Response
	}{
		{
			name:  "verified",
			input: `{"token":"valid-token"}`,
			output: testutil.Response{
				Status: http.StatusOK,
				Body:   `{"email":"new@example.com"}`,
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
			name:  "unknown token",
			input: `{"token":"unknown-token"}`,
			output: testutil.Response{
				Status: http.StatusGone,
				Body:   `{"error":"invalid or expired token"}`,
			},
		},
		{
			name:  "expired token",
			input: `{"token":"expired-token"}`,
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
			res, body := testutil.Send(t, sut, http.MethodPost, "/api/v1/signup:verify", tt.input)

			// Assert
			testutil.AssertResponse(t, res, body, tt.output)
		})
	}
}
