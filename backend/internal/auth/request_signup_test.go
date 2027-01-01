package auth

import (
	"context"
	"errors"
	"slices"
	"testing"
	"time"
)

func TestRequestSignupSendsVerification(t *testing.T) {
	// Arrange
	store := &fakeStore{}
	mailer := &fakeMailer{}
	sut := NewRequestSignupUseCase(store, fakeHumanVerifier{}, mailer)

	// Act
	_, err := sut.Execute(context.Background(), "a@example.com", "token")

	// Assert
	if err != nil {
		t.Fatal(err)
	}
	if len(mailer.verifications) != 1 || len(mailer.notices) != 0 || mailer.verifications[0].to != "a@example.com" {
		t.Fatalf("sent %+v and %+v", mailer.verifications, mailer.notices)
	}
	if len(store.pendingSignups.signups) != 1 {
		t.Fatalf("left %+v", store.pendingSignups.signups)
	}
	got := store.pendingSignups.signups[0]
	if got.Email != "a@example.com" || got.TokenHash != mailer.verifications[0].token.Hash() {
		t.Errorf("saved %+v", got)
	}
	if got.ExpiresAt.Sub(got.SentAt) != SignupTokenExpiryDuration || time.Since(got.SentAt) > time.Minute {
		t.Errorf("saved %+v", got)
	}
}

func TestRequestSignupNotifiesRegisteredEmail(t *testing.T) {
	// Arrange
	store := &fakeStore{users: fakeUserRepository{users: []User{{Email: "a@example.com"}}}}
	mailer := &fakeMailer{}
	sut := NewRequestSignupUseCase(store, fakeHumanVerifier{}, mailer)

	// Act
	_, err := sut.Execute(context.Background(), "a@example.com", "token")

	// Assert
	if err != nil {
		t.Fatal(err)
	}
	if len(mailer.verifications) != 0 || !slices.Equal(mailer.notices, []Email{"a@example.com"}) {
		t.Errorf("sent %+v and %+v", mailer.verifications, mailer.notices)
	}
	if len(store.pendingSignups.signups) != 1 {
		t.Errorf("left %+v, so no cooldown applies", store.pendingSignups.signups)
	}
}

func TestRequestSignupReplacesTokenAfterCooldown(t *testing.T) {
	// Arrange
	sentAt := time.Now().Add(-SignupMailCooldown)
	store := &fakeStore{pendingSignups: fakePendingSignupRepository{signups: []PendingSignup{{Email: "a@example.com", TokenHash: "old", SentAt: sentAt}}}}
	mailer := &fakeMailer{}
	sut := NewRequestSignupUseCase(store, fakeHumanVerifier{}, mailer)

	// Act
	_, err := sut.Execute(context.Background(), "a@example.com", "token")

	// Assert
	if err != nil {
		t.Fatal(err)
	}
	if len(mailer.verifications) != 1 || len(store.pendingSignups.signups) != 1 || store.pendingSignups.signups[0].TokenHash != mailer.verifications[0].token.Hash() {
		t.Errorf("sent %+v and left %+v", mailer.verifications, store.pendingSignups.signups)
	}
}

func TestRequestSignupRefusesDuringCooldown(t *testing.T) {
	// Arrange
	sentAt := time.Now().Add(-10 * time.Second)
	store := &fakeStore{pendingSignups: fakePendingSignupRepository{signups: []PendingSignup{{Email: "a@example.com", TokenHash: "old", SentAt: sentAt}}}}
	mailer := &fakeMailer{}
	sut := NewRequestSignupUseCase(store, fakeHumanVerifier{}, mailer)

	// Act
	retryAfter, err := sut.Execute(context.Background(), "a@example.com", "token")

	// Assert
	if !errors.Is(err, ErrSignupTooSoon) || retryAfter <= 0 || retryAfter > 50*time.Second {
		t.Errorf("got %v, %v", retryAfter, err)
	}
	if len(mailer.verifications) != 0 || store.pendingSignups.signups[0].TokenHash != "old" {
		t.Errorf("sent %+v and left %+v", mailer.verifications, store.pendingSignups.signups)
	}
}

func TestRequestSignupFailures(t *testing.T) {
	failure := errors.New("failure")
	tests := []struct {
		name      string
		input     string
		verifier  fakeHumanVerifier
		mailer    fakeMailer
		store     fakeStore
		outputErr error
	}{
		{
			name:      "not a person",
			input:     "a@example.com",
			verifier:  fakeHumanVerifier{err: ErrNotHuman},
			outputErr: ErrNotHuman,
		},
		{
			name:      "invalid email",
			input:     "example.com",
			outputErr: ErrInvalidEmailSyntax,
		},
		{
			name:      "signup cannot be saved",
			input:     "a@example.com",
			store:     fakeStore{pendingSignups: fakePendingSignupRepository{writeErr: failure}},
			outputErr: failure,
		},
		// Nothing is left behind, so that the next request is not refused.
		{
			name:      "user cannot be read",
			input:     "a@example.com",
			store:     fakeStore{users: fakeUserRepository{findErr: failure}},
			outputErr: failure,
		},
		{
			name:      "mail cannot be sent",
			input:     "a@example.com",
			mailer:    fakeMailer{err: failure},
			outputErr: failure,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store, mailer := tt.store, tt.mailer
			sut := NewRequestSignupUseCase(&store, tt.verifier, &mailer)

			// Act
			_, err := sut.Execute(context.Background(), tt.input, "token")

			// Assert
			if !errors.Is(err, tt.outputErr) {
				t.Errorf("got %v, want %v", err, tt.outputErr)
			}
			if len(mailer.verifications) != 0 || len(store.pendingSignups.signups) != 0 {
				t.Errorf("sent %+v and left %+v", mailer.verifications, store.pendingSignups.signups)
			}
		})
	}
}
