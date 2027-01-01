package auth

import (
	"context"
	"errors"
)

type LoginUseCase struct {
	store       Store
	idGenerator IDGenerator
	hasher      PasswordHasher
	verifier    HumanVerifier
}

func NewLoginUseCase(store Store, idGenerator IDGenerator, hasher PasswordHasher, verifier HumanVerifier) *LoginUseCase {
	return &LoginUseCase{store: store, idGenerator: idGenerator, hasher: hasher, verifier: verifier}
}

func (uc *LoginUseCase) Execute(ctx context.Context, email, password, humanToken string) (newSession Session, err error) {
	// Verified first, so that a bot learns nothing about the password.
	if err := uc.verifier.Verify(ctx, humanToken); err != nil {
		return NewEmptySession(), err
	}

	user, err := uc.store.Users().FindByEmail(ctx, email)
	if errors.Is(err, ErrUserNotFound) {
		return NewEmptySession(), ErrInvalidCredentials
	}
	if err != nil {
		return NewEmptySession(), err
	}

	if !uc.hasher.Matches(password, user.PasswordHash.String()) {
		return NewEmptySession(), ErrInvalidCredentials
	}

	session := NewSession(uc.idGenerator.NewID(), user.ID)

	newSession, err = uc.store.Sessions().Save(ctx, session)
	if err != nil {
		return NewEmptySession(), err
	}

	return newSession, nil
}
