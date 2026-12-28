package auth

import (
	"context"
	"errors"
)

type LoginUseCase struct {
	store       Store
	idGenerator IDGenerator
	hasher      PasswordHasher
}

func NewLoginUseCase(store Store, idGenerator IDGenerator, hasher PasswordHasher) *LoginUseCase {
	return &LoginUseCase{store: store, idGenerator: idGenerator, hasher: hasher}
}

func (uc *LoginUseCase) Execute(ctx context.Context, email, password string) (newSession Session, err error) {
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
