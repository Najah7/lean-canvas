package auth

import (
	"context"
	"errors"
	"slices"
	"testing"
)

func TestSignupCreatesUserAndSession(t *testing.T) {
	// Arrange
	store := &fakeStore{}
	sut := NewSignupUseCase(store, &fakeIDGenerator{}, fakeHasher{}, fakeHumanVerifier{})

	// Act
	got, err := sut.Execute(context.Background(), "a@example.com", "password123", "Alice", "token")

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
}

func TestSignupFailures(t *testing.T) {
	type signupInput struct{ email, password string }
	failure := errors.New("failure")
	tests := []struct {
		name        string
		input       signupInput
		hasher      fakeHasher
		verifier    fakeHumanVerifier
		store       fakeStore
		outputErr   error
		outputUsers []User
	}{
		{
			name:      "invalid input",
			input:     signupInput{email: "a@example.com", password: "short"},
			outputErr: ErrShortPassword,
		},
		{
			name:      "not a person",
			input:     signupInput{email: "a@example.com", password: "password123"},
			verifier:  fakeHumanVerifier{err: ErrNotHuman},
			outputErr: ErrNotHuman,
		},
		{
			name:      "hasher failure",
			input:     signupInput{email: "a@example.com", password: "password123"},
			hasher:    fakeHasher{err: failure},
			outputErr: failure,
		},
		{
			name:        "email already exists",
			input:       signupInput{email: "a@example.com", password: "password123"},
			store:       fakeStore{users: fakeUserRepository{users: []User{{Email: "a@example.com"}}}},
			outputErr:   ErrEmailAlreadyExists,
			outputUsers: []User{{Email: "a@example.com"}},
		},
		{
			name:      "session cannot be saved",
			input:     signupInput{email: "a@example.com", password: "password123"},
			store:     fakeStore{sessions: fakeSessionRepository{writeErr: failure}},
			outputErr: failure,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := tt.store
			sut := NewSignupUseCase(&store, &fakeIDGenerator{}, tt.hasher, tt.verifier)

			// Act
			got, err := sut.Execute(context.Background(), tt.input.email, tt.input.password, "Alice", "token")

			// Assert
			if !errors.Is(err, tt.outputErr) || !got.IsZero() {
				t.Errorf("got %+v, %v; want no session and %v", got, err, tt.outputErr)
			}
			if !slices.Equal(store.users.users, tt.outputUsers) || len(store.sessions.sessions) != 0 {
				t.Errorf("left users %+v and sessions %+v", store.users.users, store.sessions.sessions)
			}
		})
	}
}
