package auth

import (
	"errors"
	"strings"
	"testing"
)

func TestNewEmail(t *testing.T) {
	tests := []struct {
		name      string
		input     string
		output    Email
		outputErr error
	}{
		{
			name:   "address",
			input:  "a@example.com",
			output: "a@example.com",
		},
		{
			name:   "subdomain and plus",
			input:  "a+b@mail.example.com",
			output: "a+b@mail.example.com",
		},
		{
			name:   "keeps the case",
			input:  "A@Example.com",
			output: "A@Example.com",
		},
		{
			name:      "empty",
			input:     "",
			outputErr: ErrInvalidEmailSyntax,
		},
		{
			name:      "no at sign",
			input:     "example.com",
			outputErr: ErrInvalidEmailSyntax,
		},
		{
			name:      "no domain",
			input:     "a@",
			outputErr: ErrInvalidEmailSyntax,
		},
		{
			name:      "no local part",
			input:     "@example.com",
			outputErr: ErrInvalidEmailSyntax,
		},
		{
			name:      "display name",
			input:     "A <a@example.com>",
			outputErr: ErrEmailContainsDisplayName,
		},
		{
			name:      "angle brackets",
			input:     "<a@example.com>",
			outputErr: ErrEmailContainsDisplayName,
		},
		{
			name:      "surrounding spaces",
			input:     " a@example.com ",
			outputErr: ErrEmailContainsDisplayName,
		},
		{
			name:      "too long",
			input:     strings.Repeat("a", 243) + "@example.com",
			outputErr: ErrEmailTooLong,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := NewEmail

			// Act
			got, err := sut(tt.input)

			// Assert
			if !errors.Is(err, tt.outputErr) || got != tt.output {
				t.Errorf("got %q, %v; want %q, %v", got, err, tt.output, tt.outputErr)
			}
		})
	}
}

func TestNewUser(t *testing.T) {
	type newUserInput struct{ email, password, displayName string }
	failure := errors.New("hash failure")
	tests := []struct {
		name      string
		input     newUserInput
		hasher    fakeHasher
		output    User
		outputErr error
	}{
		{
			name:   "valid",
			input:  newUserInput{email: "a@example.com", password: "password123", displayName: " Alice "},
			output: User{ID: "id", Email: "a@example.com", PasswordHash: "hashed:password123", DisplayName: "Alice"},
		},
		{
			name:      "invalid email",
			input:     newUserInput{email: "a", password: "password123", displayName: "Alice"},
			output:    NewEmptyUser(),
			outputErr: ErrInvalidEmailSyntax,
		},
		{
			name:      "invalid password",
			input:     newUserInput{email: "a@example.com", password: "short", displayName: "Alice"},
			output:    NewEmptyUser(),
			outputErr: ErrShortPassword,
		},
		{
			name:      "email is checked first",
			input:     newUserInput{email: "a", password: "", displayName: "Alice"},
			output:    NewEmptyUser(),
			outputErr: ErrInvalidEmailSyntax,
		},
		{
			name:      "blank display name",
			input:     newUserInput{email: "a@example.com", password: "password123", displayName: "  "},
			output:    NewEmptyUser(),
			outputErr: ErrEmptyDisplayName,
		},
		{
			name:   "longest display name, counted in characters",
			input:  newUserInput{email: "a@example.com", password: "password123", displayName: strings.Repeat("あ", 50)},
			output: User{ID: "id", Email: "a@example.com", PasswordHash: "hashed:password123", DisplayName: DisplayName(strings.Repeat("あ", 50))},
		},
		{
			name:      "display name too long",
			input:     newUserInput{email: "a@example.com", password: "password123", displayName: strings.Repeat("a", 51)},
			output:    NewEmptyUser(),
			outputErr: ErrDisplayNameTooLong,
		},
		{
			name:      "hasher failure",
			input:     newUserInput{email: "a@example.com", password: "password123", displayName: " Alice "},
			hasher:    fakeHasher{err: failure},
			output:    NewEmptyUser(),
			outputErr: failure,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := NewUser

			// Act
			got, err := sut("id", tt.input.email, tt.input.password, tt.input.displayName, tt.hasher)

			// Assert
			if !errors.Is(err, tt.outputErr) || got != tt.output {
				t.Errorf("got %+v, %v; want %+v, %v", got, err, tt.output, tt.outputErr)
			}
		})
	}
}

func TestUserIsZero(t *testing.T) {
	tests := []struct {
		name   string
		input  User
		output bool
	}{
		{
			name:   "empty",
			input:  NewEmptyUser(),
			output: true,
		},
		{
			name:   "has an ID",
			input:  User{ID: "id"},
			output: false,
		},
		{
			name:   "has an email",
			input:  User{Email: "a@example.com"},
			output: false,
		},
		{
			name:   "has a password hash",
			input:  User{PasswordHash: "hash"},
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
