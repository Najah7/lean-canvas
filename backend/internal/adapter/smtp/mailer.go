package smtp

import (
	"context"
	"log/slog"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
)

type Mailer struct {
	client client
	origin string
}

// Without a host nothing is sent, so that the tests need no mail server.
func NewMailer(host, port, username, password, from, origin string) Mailer {
	return Mailer{client: client{host: host, port: port, username: username, password: password, from: from}, origin: origin}
}

func (m Mailer) SendSignupVerification(ctx context.Context, to auth.Email, token auth.SignupToken) error {
	// In the fragment, which browsers do not send, so that the token never reaches access logs.
	message, err := signupVerificationMessage(m.origin + "/signup/verify#token=" + string(token))
	if err != nil {
		return err
	}
	return m.deliver(ctx, to, message)
}

func (m Mailer) SendAlreadyRegistered(ctx context.Context, to auth.Email) error {
	message, err := alreadyRegisteredMessage(m.origin + "/login")
	if err != nil {
		return err
	}
	return m.deliver(ctx, to, message)
}

func (m Mailer) deliver(ctx context.Context, to auth.Email, message message) error {
	if m.client.host == "" {
		slog.InfoContext(ctx, "mail not sent", slog.String("event.name", "mail.skipped"))
		return nil
	}
	return m.client.send(ctx, to, message)
}
