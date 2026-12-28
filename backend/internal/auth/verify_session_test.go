package auth

import (
	"context"
	"errors"
	"slices"
	"testing"
	"time"
)

func TestVerifySessionExtendsValidSession(t *testing.T) {
	// Arrange
	current := Session{ID: "session-id", UserID: "user-id", Expiry: time.Now().Add(time.Minute)}
	store := &fakeStore{sessions: fakeSessionRepository{sessions: []Session{current}}}
	sut := &VerifySessionUseCase{store: store}

	// Act
	got, err := sut.Execute(context.Background(), "session-id")

	// Assert
	if err != nil {
		t.Fatal(err)
	}
	if got.ID != current.ID || got.UserID != current.UserID || !got.Expiry.After(current.Expiry) {
		t.Errorf("got %+v", got)
	}
	if !slices.Equal(store.sessions.sessions, []Session{got}) {
		t.Errorf("stored %+v", store.sessions.sessions)
	}
}

func TestVerifySessionFailures(t *testing.T) {
	failure := errors.New("failure")
	tests := []struct {
		name           string
		input          string
		sessions       fakeSessionRepository
		outputErrs     []error
		outputSessions []Session
	}{
		{
			name:       "unknown session",
			input:      "session-id",
			outputErrs: []error{ErrInvalidSession},
		},
		{
			name:       "session cannot be read",
			input:      "session-id",
			sessions:   fakeSessionRepository{findErr: failure},
			outputErrs: []error{failure},
		},
		{
			name:       "expired session is deleted",
			input:      "session-id",
			sessions:   fakeSessionRepository{sessions: []Session{{ID: "session-id", UserID: "user-id", Expiry: time.Date(2000, 1, 1, 0, 0, 0, 0, time.UTC)}}},
			outputErrs: []error{ErrInvalidSession},
		},
		{
			name:           "expired session cannot be deleted",
			input:          "session-id",
			sessions:       fakeSessionRepository{sessions: []Session{{ID: "session-id", UserID: "user-id", Expiry: time.Date(2000, 1, 1, 0, 0, 0, 0, time.UTC)}}, writeErr: failure},
			outputErrs:     []error{ErrInvalidSession, failure},
			outputSessions: []Session{{ID: "session-id", UserID: "user-id", Expiry: time.Date(2000, 1, 1, 0, 0, 0, 0, time.UTC)}},
		},
		{
			name:           "logged out between the read and the write",
			input:          "session-id",
			sessions:       fakeSessionRepository{sessions: []Session{{ID: "session-id", UserID: "user-id", Expiry: time.Date(2999, 1, 1, 0, 0, 0, 0, time.UTC)}}, writeErr: ErrSessionNotFound},
			outputErrs:     []error{ErrInvalidSession},
			outputSessions: []Session{{ID: "session-id", UserID: "user-id", Expiry: time.Date(2999, 1, 1, 0, 0, 0, 0, time.UTC)}},
		},
		{
			name:           "session cannot be extended",
			input:          "session-id",
			sessions:       fakeSessionRepository{sessions: []Session{{ID: "session-id", UserID: "user-id", Expiry: time.Date(2999, 1, 1, 0, 0, 0, 0, time.UTC)}}, writeErr: failure},
			outputErrs:     []error{failure},
			outputSessions: []Session{{ID: "session-id", UserID: "user-id", Expiry: time.Date(2999, 1, 1, 0, 0, 0, 0, time.UTC)}},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := &fakeStore{sessions: tt.sessions}
			sut := &VerifySessionUseCase{store: store}

			// Act
			got, err := sut.Execute(context.Background(), tt.input)

			// Assert
			for _, want := range tt.outputErrs {
				if !errors.Is(err, want) {
					t.Errorf("got %v, want %v", err, want)
				}
			}
			if !got.IsZero() {
				t.Errorf("got %+v, want no session", got)
			}
			if !slices.Equal(store.sessions.sessions, tt.outputSessions) {
				t.Errorf("left %+v, want %+v", store.sessions.sessions, tt.outputSessions)
			}
		})
	}
}
