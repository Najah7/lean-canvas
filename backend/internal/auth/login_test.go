package auth

import (
	"context"
	"errors"
	"slices"
	"testing"
)

func TestLoginCreatesSession(t *testing.T) {
	// Arrange
	store := &fakeStore{users: fakeUserRepository{users: []User{User{ID: "user-id", Email: "a@example.com", PasswordHash: "hashed:password123"}}}}
	sut := NewLoginUseCase(store, &fakeIDGenerator{}, fakeHasher{}, fakeHumanVerifier{})

	// Act
	got, err := sut.Execute(context.Background(), "a@example.com", "password123", "token")

	// Assert
	if err != nil {
		t.Fatal(err)
	}
	if got.ID != "id-1" || got.UserID != "user-id" {
		t.Errorf("got %+v", got)
	}
	if !slices.Equal(store.sessions.sessions, []Session{got}) {
		t.Errorf("saved sessions %+v", store.sessions.sessions)
	}
}

func TestLoginFailures(t *testing.T) {
	type loginInput struct{ email, password string }
	failure := errors.New("failure")
	tests := []struct {
		name      string
		input     loginInput
		store     fakeStore
		verifier  fakeHumanVerifier
		outputErr error
	}{
		{
			name:      "not a human",
			input:     loginInput{email: "a@example.com", password: "password123"},
			store:     fakeStore{users: fakeUserRepository{users: []User{User{ID: "user-id", Email: "a@example.com", PasswordHash: "hashed:password123"}}}},
			verifier:  fakeHumanVerifier{err: ErrNotHuman},
			outputErr: ErrNotHuman,
		},
		{
			name:      "unknown email",
			input:     loginInput{email: "a@example.com", password: "password123"},
			outputErr: ErrInvalidCredentials,
		},
		{
			name:      "wrong password",
			input:     loginInput{email: "a@example.com", password: "wrongpassword"},
			store:     fakeStore{users: fakeUserRepository{users: []User{User{ID: "user-id", Email: "a@example.com", PasswordHash: "hashed:password123"}}}},
			outputErr: ErrInvalidCredentials,
		},
		{
			name:      "user cannot be read",
			input:     loginInput{email: "a@example.com", password: "password123"},
			store:     fakeStore{users: fakeUserRepository{findErr: failure}},
			outputErr: failure,
		},
		{
			name:  "session cannot be saved",
			input: loginInput{email: "a@example.com", password: "password123"},
			store: fakeStore{
				users:    fakeUserRepository{users: []User{User{ID: "user-id", Email: "a@example.com", PasswordHash: "hashed:password123"}}},
				sessions: fakeSessionRepository{writeErr: failure},
			},
			outputErr: failure,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := tt.store
			sut := NewLoginUseCase(&store, &fakeIDGenerator{}, fakeHasher{}, tt.verifier)

			// Act
			got, err := sut.Execute(context.Background(), tt.input.email, tt.input.password, "token")

			// Assert
			if !errors.Is(err, tt.outputErr) || !got.IsZero() {
				t.Errorf("got %+v, %v; want no session and %v", got, err, tt.outputErr)
			}
			if len(store.sessions.sessions) != 0 {
				t.Errorf("saved sessions %+v", store.sessions.sessions)
			}
		})
	}
}
