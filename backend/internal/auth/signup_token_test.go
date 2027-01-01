package auth

import (
	"encoding/base64"
	"testing"
)

func TestNewSignupToken(t *testing.T) {
	// Arrange
	sut := newSignupToken

	// Act
	got, other := sut(), sut()

	// Assert
	decoded, err := base64.RawURLEncoding.DecodeString(string(got))
	if err != nil || len(decoded) != 32 || got == other {
		t.Errorf("got %q and %q, %v", got, other, err)
	}
}

func TestSignupTokenHash(t *testing.T) {
	// Arrange
	sut := SignupToken("abc")
	output := "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"

	// Act
	got := sut.Hash()

	// Assert
	if got != output {
		t.Errorf("got %q, want %q", got, output)
	}
}
