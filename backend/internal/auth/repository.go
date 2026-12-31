package auth

import "context"

type Store interface {
	Users() UserRepository
	Sessions() SessionRepository
	// Only the Store passed to fn takes part in the transaction.
	WithinTx(ctx context.Context, fn func(Store) error) error
}

type UserRepository interface {
	FindByID(ctx context.Context, userID string) (User, error)
	FindByEmail(ctx context.Context, email string) (User, error)
	Save(ctx context.Context, user User) (User, error)
}

type SessionRepository interface {
	FindByID(ctx context.Context, sessionID string) (Session, error)
	Save(ctx context.Context, session Session) (Session, error)
	Replace(ctx context.Context, sessionID string, newSession Session) (Session, error)
	Delete(ctx context.Context, sessionID string) error
}

type HumanVerifier interface {
	// Verify returns ErrNotHuman for a token that does not prove a person sent the request.
	Verify(ctx context.Context, token string) error
}

type IDGenerator interface {
	NewID() string
}
