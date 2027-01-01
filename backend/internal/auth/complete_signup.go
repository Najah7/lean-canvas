package auth

import (
	"context"
	"errors"
)

type CompleteSignupUseCase struct {
	store       Store
	idGenerator IDGenerator
	hasher      PasswordHasher
}

func NewCompleteSignupUseCase(store Store, idGenerator IDGenerator, hasher PasswordHasher) *CompleteSignupUseCase {
	return &CompleteSignupUseCase{store: store, idGenerator: idGenerator, hasher: hasher}
}

func (uc *CompleteSignupUseCase) Execute(ctx context.Context, token, password, displayName string) (newSession Session, err error) {
	// Checked first, so that a made up token cannot make the server spend time and memory on hashing.
	signup, err := findValidSignup(ctx, uc.store.PendingSignups(), SignupToken(token))
	if err != nil {
		return NewEmptySession(), err
	}

	user, err := NewUser(uc.idGenerator.NewID(), string(signup.Email), password, displayName, uc.hasher)
	if err != nil {
		return NewEmptySession(), err
	}

	// The user is built beforehand, so that hashing the password does not hold the transaction open.
	err = uc.store.WithinTx(ctx, func(tx Store) error {
		// Locked and read again, so that the token is used only once and not after a new one replaced it.
		err := tx.PendingSignups().Lock(ctx, string(signup.Email))
		if errors.Is(err, ErrPendingSignupNotFound) {
			return ErrInvalidSignupToken
		}
		if err != nil {
			return err
		}
		if _, err := findValidSignup(ctx, tx.PendingSignups(), SignupToken(token)); err != nil {
			return err
		}

		u, err := tx.Users().Save(ctx, user)
		if err != nil {
			return err
		}
		newSession, err = tx.Sessions().Save(ctx, NewSession(uc.idGenerator.NewID(), u.ID))
		if err != nil {
			return err
		}
		return tx.PendingSignups().Delete(ctx, string(signup.Email))
	})
	if err != nil {
		return NewEmptySession(), err
	}

	return newSession, nil
}
