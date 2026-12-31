package auth

import "errors"

// Repositories return these instead of driver errors, so that use cases do not depend on the database.
var (
	ErrUserNotFound       = errors.New("user not found")
	ErrSessionNotFound    = errors.New("session not found")
	ErrEmailAlreadyExists = errors.New("email already exists")
)

var (
	// One error for both an unknown email and a wrong password, so that registered emails cannot be discovered.
	ErrInvalidCredentials = errors.New("invalid email or password")
	ErrInvalidSession     = errors.New("invalid session")
	ErrNotHuman           = errors.New("human verification failed")
)
