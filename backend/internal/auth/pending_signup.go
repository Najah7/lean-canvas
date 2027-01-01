package auth

import "time"

const (
	SignupTokenExpiryDuration = 30 * time.Minute
	// Keeps anyone from flooding a mailbox with mails.
	SignupMailCooldown = time.Minute
)

type PendingSignup struct {
	Email     Email
	TokenHash string
	ExpiresAt time.Time
	SentAt    time.Time
}

func NewEmptyPendingSignup() PendingSignup {
	return PendingSignup{}
}

// NewPendingSignup returns a signup whose mail is not sent yet, so that no cooldown applies to it.
func NewPendingSignup(email string, token SignupToken) (PendingSignup, error) {
	signupEmail, err := NewEmail(email)
	if err != nil {
		return NewEmptyPendingSignup(), err
	}
	return PendingSignup{Email: signupEmail, TokenHash: token.Hash()}, nil
}

func (p PendingSignup) Sent(now time.Time) PendingSignup {
	p.SentAt = now
	p.ExpiresAt = now.Add(SignupTokenExpiryDuration)
	return p
}

func (p PendingSignup) CooldownRemaining(now time.Time) time.Duration {
	return max(p.SentAt.Add(SignupMailCooldown).Sub(now), 0)
}

func (p PendingSignup) IsExpired() bool {
	return !p.ExpiresAt.After(time.Now())
}
