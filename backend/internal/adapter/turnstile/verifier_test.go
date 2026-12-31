package turnstile

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
)

func TestVerify(t *testing.T) {
	type verifyInput struct {
		secret, token, response string
		status                  int
	}
	tests := []struct {
		name      string
		input     verifyInput
		outputErr error
		failed    bool
	}{
		{
			name:  "accepted",
			input: verifyInput{secret: "secret", token: "token", response: `{"success":true}`, status: http.StatusOK},
		},
		{
			name:      "rejected",
			input:     verifyInput{secret: "secret", token: "token", response: `{"success":false}`, status: http.StatusOK},
			outputErr: auth.ErrNotHuman,
			failed:    true,
		},
		{
			name:      "no token",
			input:     verifyInput{secret: "secret", response: `{"success":true}`, status: http.StatusOK},
			outputErr: auth.ErrNotHuman,
			failed:    true,
		},
		{
			name:  "no secret",
			input: verifyInput{response: `{"success":false}`, status: http.StatusOK},
		},
		{
			name:   "service unavailable",
			input:  verifyInput{secret: "secret", token: "token", status: http.StatusServiceUnavailable},
			failed: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
				w.WriteHeader(tt.input.status)
				_, _ = w.Write([]byte(tt.input.response))
			}))
			defer server.Close()
			sut := NewVerifier(tt.input.secret)
			sut.endpoint = server.URL

			// Act
			err := sut.Verify(context.Background(), tt.input.token)

			// Assert
			if (err != nil) != tt.failed || (tt.outputErr != nil && !errors.Is(err, tt.outputErr)) {
				t.Errorf("got %v, want %v", err, tt.outputErr)
			}
		})
	}
}
