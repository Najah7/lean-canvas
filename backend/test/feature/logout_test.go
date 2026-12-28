package feature_test

import (
	"net/http"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestLogout(t *testing.T) {
	tests := []struct {
		name   string
		input  []*http.Cookie
		output testutil.Response
	}{
		{
			name:  "logged out",
			input: []*http.Cookie{{Name: "session_id", Value: "existing-session"}},
			output: testutil.Response{
				Status: http.StatusNoContent,
				Cookie: testutil.SessionCleared,
			},
		},
		{
			name:  "unknown session",
			input: []*http.Cookie{{Name: "session_id", Value: "unknown-session"}},
			output: testutil.Response{
				Status: http.StatusNoContent,
				Cookie: testutil.SessionCleared,
			},
		},
		{
			name: "no cookie",
			output: testutil.Response{
				Status: http.StatusNoContent,
				Cookie: testutil.SessionCleared,
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := testutil.NewServer(t)
			// Inserted directly, because the API issues random session IDs that the table cannot name.
			testutil.Exec(t, `
				INSERT INTO users (id, email, password_hash, display_name) VALUES ('user-id', 'registered@example.com', 'unused', 'Alice');
				INSERT INTO sessions (id, user_id, expires_at) VALUES ('existing-session', 'user-id', now() + interval '1 hour');
			`)

			// Act
			res, body := testutil.Send(t, sut, http.MethodPost, "/api/v1/logout", "", tt.input...)

			// Assert
			testutil.AssertResponse(t, res, body, tt.output)
		})
	}
}
