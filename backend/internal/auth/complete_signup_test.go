package auth

import (
	"context"
	"errors"
	"slices"
	"testing"
	"time"
)

func TestCompleteSignupCreatesUserAndSession(t *testing.T) {
	// Arrange
	store := &fakeStore{pendingSignups: fakePendingSignupRepository{signups: []PendingSignup{{Email: "a@example.com", TokenHash: SignupToken("token").Hash(), ExpiresAt: time.Now().Add(time.Minute)}}}}
	sut := NewCompleteSignupUseCase(store, &fakeIDGenerator{}, fakeHasher{})

	// Act
	got, err := sut.Execute(context.Background(), "token", "password123", "Alice")

	// Assert
	if err != nil {
		t.Fatal(err)
	}
	outputUser := User{ID: "id-1", Email: "a@example.com", PasswordHash: "hashed:password123", DisplayName: "Alice"}
	if !slices.Equal(store.users.users, []User{outputUser}) {
		t.Errorf("saved users %+v", store.users.users)
	}
	if got.ID != "id-2" || got.UserID != "id-1" {
		t.Errorf("got %+v", got)
	}
	if !slices.Equal(store.sessions.sessions, []Session{got}) {
		t.Errorf("saved sessions %+v", store.sessions.sessions)
	}
	if len(store.pendingSignups.signups) != 0 {
		t.Errorf("left %+v", store.pendingSignups.signups)
	}
}

func TestCompleteSignupFailures(t *testing.T) {
	type completeInput struct{ token, password, displayName string }
	failure := errors.New("failure")
	tests := []struct {
		name      string
		input     completeInput
		hasher    fakeHasher
		expiresIn time.Duration
		users     []User
		sessions  fakeSessionRepository
		outputErr error
	}{
		{
			name:      "unknown token",
			input:     completeInput{token: "unknown", password: "password123", displayName: "Alice"},
			expiresIn: time.Minute,
			outputErr: ErrInvalidSignupToken,
		},
		{
			name:      "expired token",
			input:     completeInput{token: "token", password: "password123", displayName: "Alice"},
			expiresIn: -time.Second,
			outputErr: ErrInvalidSignupToken,
		},
		{
			name:      "short password",
			input:     completeInput{token: "token", password: "short", displayName: "Alice"},
			expiresIn: time.Minute,
			outputErr: ErrShortPassword,
		},
		{
			name:      "empty display name",
			input:     completeInput{token: "token", password: "password123", displayName: " "},
			expiresIn: time.Minute,
			outputErr: ErrEmptyDisplayName,
		},
		{
			name:      "hasher failure",
			input:     completeInput{token: "token", password: "password123", displayName: "Alice"},
			hasher:    fakeHasher{err: failure},
			expiresIn: time.Minute,
			outputErr: failure,
		},
		{
			name:      "email already exists",
			input:     completeInput{token: "token", password: "password123", displayName: "Alice"},
			expiresIn: time.Minute,
			users:     []User{{Email: "a@example.com"}},
			outputErr: ErrEmailAlreadyExists,
		},
		{
			name:      "session cannot be saved",
			input:     completeInput{token: "token", password: "password123", displayName: "Alice"},
			expiresIn: time.Minute,
			sessions:  fakeSessionRepository{writeErr: failure},
			outputErr: failure,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			signup := PendingSignup{Email: "a@example.com", TokenHash: SignupToken("token").Hash(), ExpiresAt: time.Now().Add(tt.expiresIn)}
			store := &fakeStore{
				users:          fakeUserRepository{users: slices.Clone(tt.users)},
				sessions:       tt.sessions,
				pendingSignups: fakePendingSignupRepository{signups: []PendingSignup{signup}},
			}
			sut := NewCompleteSignupUseCase(store, &fakeIDGenerator{}, tt.hasher)

			// Act
			got, err := sut.Execute(context.Background(), tt.input.token, tt.input.password, tt.input.displayName)

			// Assert
			if !errors.Is(err, tt.outputErr) || !got.IsZero() {
				t.Errorf("got %+v, %v; want no session and %v", got, err, tt.outputErr)
			}
			if !slices.Equal(store.users.users, tt.users) || len(store.sessions.sessions) != 0 {
				t.Errorf("left users %+v and sessions %+v", store.users.users, store.sessions.sessions)
			}
			if !slices.Equal(store.pendingSignups.signups, []PendingSignup{signup}) {
				t.Errorf("left signups %+v", store.pendingSignups.signups)
			}
		})
	}
}
