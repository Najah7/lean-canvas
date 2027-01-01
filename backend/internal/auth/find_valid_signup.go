package auth

import (
	"context"
	"errors"
)

func findValidSignup(ctx context.Context, signups PendingSignupRepository, token SignupToken) (PendingSignup, error) {
	signup, err := signups.FindByTokenHash(ctx, token.Hash())
	if errors.Is(err, ErrPendingSignupNotFound) {
		return NewEmptyPendingSignup(), ErrInvalidSignupToken
	}
	if err != nil {
		return NewEmptyPendingSignup(), err
	}
	if signup.IsExpired() {
		return NewEmptyPendingSignup(), ErrInvalidSignupToken
	}
	return signup, nil
}
