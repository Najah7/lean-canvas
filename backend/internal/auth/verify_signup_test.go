package auth

import (
	"context"
	"errors"
	"testing"
	"time"
)

func TestVerifySignup(t *testing.T) {
	failure := errors.New("failure")
	tests := []struct {
		name      string
		input     string
		store     fakeStore
		output    Email
		outputErr error
	}{
		{
			name:   "valid token",
			input:  "token",
			store:  fakeStore{pendingSignups: fakePendingSignupRepository{signups: []PendingSignup{{Email: "a@example.com", TokenHash: SignupToken("token").Hash(), ExpiresAt: time.Now().Add(time.Minute)}}}},
			output: "a@example.com",
		},
		{
			name:      "unknown token",
			input:     "unknown",
			store:     fakeStore{pendingSignups: fakePendingSignupRepository{signups: []PendingSignup{{Email: "a@example.com", TokenHash: SignupToken("token").Hash(), ExpiresAt: time.Now().Add(time.Minute)}}}},
			outputErr: ErrInvalidSignupToken,
		},
		{
			name:      "expired token",
			input:     "token",
			store:     fakeStore{pendingSignups: fakePendingSignupRepository{signups: []PendingSignup{{Email: "a@example.com", TokenHash: SignupToken("token").Hash(), ExpiresAt: time.Now().Add(-time.Second)}}}},
			outputErr: ErrInvalidSignupToken,
		},
		{
			name:      "signup cannot be read",
			input:     "token",
			store:     fakeStore{pendingSignups: fakePendingSignupRepository{findErr: failure}},
			outputErr: failure,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			store := tt.store
			sut := NewVerifySignupUseCase(&store)

			// Act
			got, err := sut.Execute(context.Background(), tt.input)

			// Assert
			if got != tt.output || !errors.Is(err, tt.outputErr) {
				t.Errorf("got %q, %v; want %q, %v", got, err, tt.output, tt.outputErr)
			}
		})
	}
}
