package auth

import "context"

type SignupUseCase struct {
	store       Store
	idGenerator IDGenerator
	hasher      PasswordHasher
	verifier    HumanVerifier
}

func NewSignupUseCase(store Store, idGenerator IDGenerator, hasher PasswordHasher, verifier HumanVerifier) *SignupUseCase {
	return &SignupUseCase{store: store, idGenerator: idGenerator, hasher: hasher, verifier: verifier}
}

func (uc *SignupUseCase) Execute(ctx context.Context, email, password, displayName, humanToken string) (newSession Session, err error) {
	// Verified first, so that a bot cannot make the server spend time and memory on hashing.
	if err := uc.verifier.Verify(ctx, humanToken); err != nil {
		return NewEmptySession(), err
	}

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
