package auth

import (
	"context"
	"errors"
	"time"
)

type RequestSignupUseCase struct {
	store    Store
	verifier HumanVerifier
	mailer   Mailer
}

func NewRequestSignupUseCase(store Store, verifier HumanVerifier, mailer Mailer) *RequestSignupUseCase {
	return &RequestSignupUseCase{store: store, verifier: verifier, mailer: mailer}
}

// Execute returns how long to wait with ErrSignupTooSoon.
func (uc *RequestSignupUseCase) Execute(ctx context.Context, email, humanToken string) (retryAfter time.Duration, err error) {
	// Verified first, so that a bot cannot make the server send mails.
	if err := uc.verifier.Verify(ctx, humanToken); err != nil {
		return 0, err
	}

	token := newSignupToken()
	signup, err := NewPendingSignup(email, token)
	if err != nil {
		return 0, err
	}

	// Registered emails are recorded too, so that the cooldown does not tell them apart.
	err = uc.store.WithinTx(ctx, func(tx Store) error {
		if err := tx.PendingSignups().SaveIfAbsent(ctx, signup); err != nil {
			return err
		}
		// Locked before reading, so that requests made at once send only one mail.
		if err := tx.PendingSignups().Lock(ctx, string(signup.Email)); err != nil {
			return err
		}
		current, err := tx.PendingSignups().FindByEmail(ctx, string(signup.Email))
		if err != nil {
			return err
		}
		now := time.Now()
		if retryAfter = current.CooldownRemaining(now); retryAfter > 0 {
			return ErrSignupTooSoon
		}
		signup = signup.Sent(now)
		return tx.PendingSignups().Replace(ctx, string(signup.Email), signup)
	})
	if err != nil {
		return retryAfter, err
	}

	if err := uc.sendMail(ctx, signup.Email, token); err != nil {
		// The request may be canceled by now, and the cooldown has to be released even so.
		return 0, errors.Join(err, uc.release(context.WithoutCancel(ctx), signup))
	}
	return 0, nil
}

func (uc *RequestSignupUseCase) sendMail(ctx context.Context, email Email, token SignupToken) error {
	_, err := uc.store.Users().FindByEmail(ctx, string(email))
	switch {
	case errors.Is(err, ErrUserNotFound):
		return uc.mailer.SendSignupVerification(ctx, email, token)
	case err != nil:
		return err
	default:
		return uc.mailer.SendAlreadyRegistered(ctx, email)
	}
}

// Removes the signup whose mail was not sent, unless a later request has replaced it.
func (uc *RequestSignupUseCase) release(ctx context.Context, signup PendingSignup) error {
	return uc.store.WithinTx(ctx, func(tx Store) error {
		err := tx.PendingSignups().Lock(ctx, string(signup.Email))
		if errors.Is(err, ErrPendingSignupNotFound) {
			return nil
		}
		if err != nil {
			return err
		}
		current, err := tx.PendingSignups().FindByEmail(ctx, string(signup.Email))
		if err != nil {
			return err
		}
		if current.TokenHash != signup.TokenHash {
			return nil
		}
		return tx.PendingSignups().Delete(ctx, string(signup.Email))
	})
}
