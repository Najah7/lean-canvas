package auth

import (
	"context"
	"errors"
)

type VerifySessionUseCase struct {
	store Store
}

func NewVerifySessionUseCase(store Store) *VerifySessionUseCase {
	return &VerifySessionUseCase{store: store}
}

func (uc *VerifySessionUseCase) Execute(ctx context.Context, sessionID string) (Session, error) {
	session, err := uc.store.Sessions().FindByID(ctx, sessionID)
	if errors.Is(err, ErrSessionNotFound) {
		return NewEmptySession(), ErrInvalidSession
	}
	// Other failures are passed through so that a database outage does not look like a logged-out user.
	if err != nil {
		return NewEmptySession(), err
	}

	if session.IsExpired() {
		if err := uc.store.Sessions().Delete(ctx, session.ID); err != nil {
			return NewEmptySession(), errors.Join(ErrInvalidSession, err)
		}
		return NewEmptySession(), ErrInvalidSession
	}

	extended, err := uc.store.Sessions().Replace(ctx, session.ID, NewSession(session.ID, session.UserID))
	// The session can be logged out between the read and the write.
	if errors.Is(err, ErrSessionNotFound) {
		return NewEmptySession(), ErrInvalidSession
	}
	if err != nil {
		return NewEmptySession(), err
	}

	return extended, nil
}
