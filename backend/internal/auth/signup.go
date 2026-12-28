package auth

import "context"

type SignupUseCase struct {
	store       Store
	idGenerator IDGenerator
	hasher      PasswordHasher
}

func NewSignupUseCase(store Store, idGenerator IDGenerator, hasher PasswordHasher) *SignupUseCase {
	return &SignupUseCase{store: store, idGenerator: idGenerator, hasher: hasher}
}

func (uc *SignupUseCase) Execute(ctx context.Context, email, password, displayName string) (newSession Session, err error) {
	user, err := NewUser(uc.idGenerator.NewID(), email, password, displayName, uc.hasher)
	if err != nil {
		return NewEmptySession(), err
	}

	// The user is built beforehand, so that hashing the password does not hold the transaction open.
	err = uc.store.WithinTx(ctx, func(tx Store) error {
		u, err := tx.Users().Save(ctx, user)
		if err != nil {
			return err
		}
		newSession, err = tx.Sessions().Save(ctx, NewSession(uc.idGenerator.NewID(), u.ID))
		return err
	})
	if err != nil {
		return NewEmptySession(), err
	}

	return newSession, nil
}
