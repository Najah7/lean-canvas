package rest_test

import (
	"context"
	"net/http"
	"testing"
)

func TestLogout(t *testing.T) {
	tests := []struct {
		name   string
		input  []*http.Cookie
		output response
	}{
		{
			name:  "logged out",
			input: []*http.Cookie{{Name: "session_id", Value: "existing-session"}},
			output: response{
				status: http.StatusNoContent,
				cookie: sessionCleared,
			},
		},
		{
			name:  "unknown session",
			input: []*http.Cookie{{Name: "session_id", Value: "unknown-session"}},
			output: response{
				status: http.StatusNoContent,
				cookie: sessionCleared,
			},
		},
		{
			name: "no cookie",
			output: response{
				status: http.StatusNoContent,
				cookie: sessionCleared,
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := newServer(t)
			// Inserted directly, because the API issues random session IDs that the table cannot name.
			if _, err := pool.Exec(context.Background(), `
				INSERT INTO users (id, email, password_hash) VALUES ('user-id', 'registered@example.com', 'unused');
				INSERT INTO sessions (id, user_id, expires_at) VALUES ('existing-session', 'user-id', now() + interval '1 hour');
			`); err != nil {
				t.Fatal(err)
			}

			// Act
			res, body := send(t, sut, http.MethodPost, "/api/v1/logout", "", tt.input...)

			// Assert
			assertResponse(t, res, body, tt.output)
		})
	}
}
