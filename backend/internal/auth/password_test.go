package auth

import (
	"errors"
	"testing"
)

func TestNewPasswordHash(t *testing.T) {
	failure := errors.New("hash failure")
	tests := []struct {
		name      string
		input     string
		hasher    fakeHasher
		output    PasswordHash
		outputErr error
	}{
		{
			name:   "valid",
			input:  "password123",
			output: "hashed:password123",
		},
		{
			name:   "minimum length",
			input:  "12345678",
			output: "hashed:12345678",
		},
		{
			name:      "one short of the minimum",
			input:     "1234567",
			outputErr: ErrShortPassword,
		},
		{
			name:      "empty",
			input:     "",
			outputErr: ErrEmptyPassword,
		},
		{
			name:      "hasher failure",
			input:     "password123",
			hasher:    fakeHasher{err: failure},
			outputErr: failure,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := NewPasswordHash

			// Act
			got, err := sut(tt.input, tt.hasher)

			// Assert
			if !errors.Is(err, tt.outputErr) || got != tt.output {
				t.Errorf("got %q, %v; want %q, %v", got, err, tt.output, tt.outputErr)
			}
		})
	}
}

func TestPasswordHashString(t *testing.T) {
	// Arrange
	sut := PasswordHash("hash")

	// Act
	got := sut.String()

	// Assert
	if got != "hash" {
		t.Errorf("got %q", got)
	}
}
