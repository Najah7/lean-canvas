package auth

import (
	"context"
	"errors"
	"slices"
	"testing"
)

func TestLogout(t *testing.T) {
	failure := errors.New("failure")
	tests := []struct {
		name           string
		input          string
		sessions       fakeSessionRepository
		outputErr      error
		outputSessions []Session
	}{
		{
			name:     "deletes the session",
			input:    "session-id",
			sessions: fakeSessionRepository{sessions: []Session{{ID: "session-id"}}},
		},
		{
			name:      "unknown session",
			input:     "session-id",
			outputErr: ErrSessionNotFound,
		},
		{
			name:           "session cannot be deleted",
			input:          "session-id",
			sessions:       fakeSessionRepository{sessions: []Session{{ID: "session-id"}}, writeErr: failure},
			outputErr:      failure,
			outputSessions: []Session{{ID: "session-id"}},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := &fakeStore{sessions: tt.sessions}
			sut := NewLogoutUseCase(store)

			// Act
			err := sut.Execute(context.Background(), tt.input)

			// Assert
			if !errors.Is(err, tt.outputErr) {
				t.Errorf("got %v, want %v", err, tt.outputErr)
			}
			if !slices.Equal(store.sessions.sessions, tt.outputSessions) {
				t.Errorf("left %+v, want %+v", store.sessions.sessions, tt.outputSessions)
			}
		})
	}
}
