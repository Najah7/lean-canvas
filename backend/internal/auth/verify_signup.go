package auth

import "context"

type VerifySignupUseCase struct {
	store Store
}

func NewVerifySignupUseCase(store Store) *VerifySignupUseCase {
	return &VerifySignupUseCase{store: store}
}

// The token is not used up, so that the page of the link can be reloaded.
func (uc *VerifySignupUseCase) Execute(ctx context.Context, token string) (Email, error) {
	signup, err := findValidSignup(ctx, uc.store.PendingSignups(), SignupToken(token))
	if err != nil {
		return "", err
	}
	return signup.Email, nil
}
