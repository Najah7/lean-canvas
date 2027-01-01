package auth

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
)

const signupTokenBytes = 32

// Whoever holds the token can create the account of the email, so it must not be guessable.
type SignupToken string

func newSignupToken() SignupToken {
	b := make([]byte, signupTokenBytes)
	// Read never fails; it stops the process instead.
	_, _ = rand.Read(b)
	return SignupToken(base64.RawURLEncoding.EncodeToString(b))
}

// A fast hash is enough, because the token is random and cannot be guessed from a dictionary.
func (t SignupToken) Hash() string {
	sum := sha256.Sum256([]byte(t))
	return hex.EncodeToString(sum[:])
}
