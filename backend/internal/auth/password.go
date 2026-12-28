package auth

import (
	"errors"
	"fmt"
)

const (
	MinPasswordLength = 8
)

var (
	ErrEmptyPassword = errors.New("password cannot be empty")
	ErrShortPassword = fmt.Errorf("password must be at least %d characters long", MinPasswordLength)
)

type PasswordHasher interface {
	Hash(password string) (string, error)
	Matches(password, hash string) bool
}

type PasswordHash string

func NewPasswordHash(password string, hasher PasswordHasher) (PasswordHash, error) {
	if password == "" {
		return "", ErrEmptyPassword
	}

	if len(password) < MinPasswordLength {
		return "", ErrShortPassword
	}

	hash, err := hasher.Hash(password)
	if err != nil {
		return "", err
	}
	return PasswordHash(hash), nil
}

func (p PasswordHash) String() string {
	return string(p)
}
