package auth

import (
	"testing"
	"time"
)

func TestNewSession(t *testing.T) {
	// Arrange
	sut := NewSession
	before := time.Now()

	// Act
	got := sut("session-id", "user-id")

	// Assert
	after := time.Now()
	if got.ID != "session-id" || got.UserID != "user-id" {
		t.Errorf("got %+v", got)
	}
	if got.Expiry.Before(before.Add(SessionExpiryDuration)) || got.Expiry.After(after.Add(SessionExpiryDuration)) {
		t.Errorf("expiry %v is not %v from now", got.Expiry, SessionExpiryDuration)
	}
}

func TestSessionIsZero(t *testing.T) {
	tests := []struct {
		name   string
		input  Session
		output bool
	}{
		{
			name:   "empty",
			input:  NewEmptySession(),
			output: true,
		},
		{
			name:   "has an ID",
			input:  Session{ID: "id"},
			output: false,
		},
		{
			name:   "has an expiry",
			input:  Session{Expiry: time.Date(2000, 1, 1, 0, 0, 0, 0, time.UTC)},
			output: false,
		},
		{
			name:   "has a user ID",
			input:  Session{UserID: "id"},
			output: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := tt.input

			// Act
			got := sut.IsZero()

			// Assert
			if got != tt.output {
				t.Errorf("got %v, want %v", got, tt.output)
			}
		})
	}
}

func TestSessionIsExpired(t *testing.T) {
	tests := []struct {
		name   string
		input  Session
		output bool
	}{
		{
			name:   "in the future",
			input:  Session{Expiry: time.Date(2999, 1, 1, 0, 0, 0, 0, time.UTC)},
			output: false,
		},
		{
			name:   "in the past",
			input:  Session{Expiry: time.Date(2000, 1, 1, 0, 0, 0, 0, time.UTC)},
			output: true,
		},
		{
			name:   "no expiry",
			input:  NewEmptySession(),
			output: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := tt.input

			// Act
			got := sut.IsExpired()

			// Assert
			if got != tt.output {
				t.Errorf("got %v, want %v", got, tt.output)
			}
		})
	}
}
