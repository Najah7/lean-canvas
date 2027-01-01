package auth

import (
	"context"
	"slices"
)

type fakePendingSignupRepository struct {
	signups  []PendingSignup
	findErr  error
	writeErr error
}

func (r *fakePendingSignupRepository) index(email string) int {
	return slices.IndexFunc(r.signups, func(p PendingSignup) bool { return p.Email == Email(email) })
}

func (r *fakePendingSignupRepository) FindByEmail(_ context.Context, email string) (PendingSignup, error) {
	if r.findErr != nil {
		return NewEmptyPendingSignup(), r.findErr
	}
	i := r.index(email)
	if i < 0 {
		return NewEmptyPendingSignup(), ErrPendingSignupNotFound
	}
	return r.signups[i], nil
}

func (r *fakePendingSignupRepository) FindByTokenHash(_ context.Context, tokenHash string) (PendingSignup, error) {
	if r.findErr != nil {
		return NewEmptyPendingSignup(), r.findErr
	}
	i := slices.IndexFunc(r.signups, func(p PendingSignup) bool { return p.TokenHash == tokenHash })
	if i < 0 {
		return NewEmptyPendingSignup(), ErrPendingSignupNotFound
	}
	return r.signups[i], nil
}

func (r *fakePendingSignupRepository) SaveIfAbsent(_ context.Context, signup PendingSignup) error {
	if r.writeErr != nil {
		return r.writeErr
	}
	if r.index(string(signup.Email)) < 0 {
		r.signups = append(r.signups, signup)
	}
	return nil
}

func (r *fakePendingSignupRepository) Lock(_ context.Context, email string) error {
	if r.index(email) < 0 {
		return ErrPendingSignupNotFound
	}
	return nil
}

func (r *fakePendingSignupRepository) Replace(_ context.Context, email string, signup PendingSignup) error {
	if r.writeErr != nil {
		return r.writeErr
	}
	i := r.index(email)
	if i < 0 {
		return ErrPendingSignupNotFound
	}
	r.signups[i] = signup
	return nil
}

func (r *fakePendingSignupRepository) Delete(_ context.Context, email string) error {
	if r.writeErr != nil {
		return r.writeErr
	}
	if i := r.index(email); i >= 0 {
		r.signups = slices.Delete(r.signups, i, i+1)
	}
	return nil
}
