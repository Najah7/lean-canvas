package smtp

import (
	"context"
	"crypto/tls"
	"errors"
	"fmt"
	"log/slog"
	"net"
	"net/mail"
	"net/smtp"
	"net/textproto"
	"time"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
)

// For the whole exchange, so that a silent server does not hold the request open.
const timeout = 10 * time.Second

type client struct {
	host     string
	port     string
	username string
	password string
	from     string
}

// The message is left out of the logs, because it holds the email and the token.
func (c client) send(ctx context.Context, to auth.Email, message message) error {
	attrs := []slog.Attr{
		slog.String("server.address", c.host),
		slog.String("server.port", c.port),
	}
	slog.LogAttrs(ctx, slog.LevelInfo, "request sent", append(attrs, slog.String("event.name", "smtp.client.request"))...)

	start := time.Now()
	err := c.exchange(ctx, to, message)

	slog.LogAttrs(ctx, slog.LevelInfo, "response received", append(attrs,
		slog.String("event.name", "smtp.client.response"),
		slog.Float64("smtp.client.request.duration", time.Since(start).Seconds()),
	)...)
	if err != nil {
		return fmt.Errorf("send mail: %w", redact(err))
	}
	return nil
}

func (c client) exchange(ctx context.Context, to auth.Email, message message) error {
	from, err := mail.ParseAddress(c.from)
	if err != nil {
		return fmt.Errorf("parse sender: %w", err)
	}
	data, err := message.encode(from, string(to), time.Now())
	if err != nil {
		return err
	}

	ctx, cancel := context.WithTimeout(ctx, timeout)
	defer cancel()
	conn, err := (&net.Dialer{}).DialContext(ctx, "tcp", net.JoinHostPort(c.host, c.port))
	if err != nil {
		return err
	}
	defer func() { _ = conn.Close() }()
	deadline, _ := ctx.Deadline()
	if err := conn.SetDeadline(deadline); err != nil {
		return err
	}

	session, err := smtp.NewClient(conn, c.host)
	if err != nil {
		return err
	}
	if ok, _ := session.Extension("STARTTLS"); ok {
		if err := session.StartTLS(&tls.Config{ServerName: c.host, MinVersion: tls.VersionTLS12}); err != nil {
			return err
		}
	}
	if c.username != "" {
		// PlainAuth refuses to send the password unencrypted to any host but this one.
		if err := session.Auth(smtp.PlainAuth("", c.username, c.password, c.host)); err != nil {
			return err
		}
	}
	if err := session.Mail(from.Address); err != nil {
		return err
	}
	if err := session.Rcpt(string(to)); err != nil {
		return err
	}
	body, err := session.Data()
	if err != nil {
		return err
	}
	if _, err := body.Write(data); err != nil {
		return err
	}
	if err := body.Close(); err != nil {
		return err
	}
	// The server has accepted the mail by now, so a failure to say goodbye is not a failure to send it.
	_ = session.Quit()
	return nil
}

// Only the status is kept of a reply of the server, because its text can name the recipient.
func redact(err error) error {
	var reply *textproto.Error
	if errors.As(err, &reply) {
		return fmt.Errorf("status %d", reply.Code)
	}
	return err
}
