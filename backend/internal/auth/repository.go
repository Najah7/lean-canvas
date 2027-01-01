package auth

import "context"

type Store interface {
	Users() UserRepository
	Sessions() SessionRepository
	PendingSignups() PendingSignupRepository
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

type PendingSignupRepository interface {
	FindByEmail(ctx context.Context, email string) (PendingSignup, error)
	FindByTokenHash(ctx context.Context, tokenHash string) (PendingSignup, error)
	// Keeps the stored signup if there is one. A row has to exist before it can be locked.
	SaveIfAbsent(ctx context.Context, signup PendingSignup) error
	// Keeps others from changing the signup until the transaction ends.
	Lock(ctx context.Context, email string) error
	Replace(ctx context.Context, email string, newSignup PendingSignup) error
	Delete(ctx context.Context, email string) error
}

type Mailer interface {
	// Sends the link with which the signup is completed.
	SendSignupVerification(ctx context.Context, to Email, token SignupToken) error
	// Sent in place of the link, so that only the owner of the mailbox learns that the email is registered.
	SendAlreadyRegistered(ctx context.Context, to Email) error
}

type HumanVerifier interface {
	// Verify returns ErrNotHuman for a token that does not prove a person sent the request.
	Verify(ctx context.Context, token string) error
}

type IDGenerator interface {
	NewID() string
}
