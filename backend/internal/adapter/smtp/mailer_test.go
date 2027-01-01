package smtp

import (
	"context"
	"io"
	"mime/quotedprintable"
	"net/mail"
	"strings"
	"testing"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
)

func TestMailer(t *testing.T) {
	type mailInput struct {
		send      func(Mailer) error
		rcptReply string
	}
	verification := func(m Mailer) error {
		return m.SendSignupVerification(context.Background(), "a@example.com", auth.SignupToken("token"))
	}
	alreadyRegistered := func(m Mailer) error {
		return m.SendAlreadyRegistered(context.Background(), "a@example.com")
	}
	tests := []struct {
		name       string
		input      mailInput
		outputLink string
		outputErr  string
	}{
		{
			name:       "signup verification",
			input:      mailInput{send: verification, rcptReply: "250 ok"},
			outputLink: "https://example.com/signup/verify#token=token",
		},
		{
			name:       "already registered",
			input:      mailInput{send: alreadyRegistered, rcptReply: "250 ok"},
			outputLink: "https://example.com/login",
		},
		{
			name:      "rejected recipient",
			input:     mailInput{send: verification, rcptReply: "550 no such user a@example.com"},
			outputErr: "send mail: status 550",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			server := newFakeServer(t, tt.input.rcptReply)
			sut := NewMailer(server.host, server.port, "", "", "Lean Canvas <no-reply@example.com>", "https://example.com")

			// Act
			err := tt.input.send(sut)

			// Assert
			if tt.outputErr != "" {
				if err == nil || err.Error() != tt.outputErr {
					t.Errorf("got %v, want %q", err, tt.outputErr)
				}
				return
			}
			if err != nil {
				t.Fatal(err)
			}
			received, err := mail.ReadMessage(strings.NewReader(<-server.received))
			if err != nil {
				t.Fatal(err)
			}
			text, err := io.ReadAll(quotedprintable.NewReader(received.Body))
			if err != nil {
				t.Fatal(err)
			}
			if to := received.Header.Get("To"); to != "a@example.com" {
				t.Errorf("sent to %q", to)
			}
			if !strings.Contains(string(text), tt.outputLink) {
				t.Errorf("sent text %q", text)
			}
		})
	}
}

func TestMailerWithoutHost(t *testing.T) {
	// Arrange
	sut := NewMailer("", "", "", "", "no-reply@example.com", "https://example.com")

	// Act
	err := sut.SendAlreadyRegistered(context.Background(), "a@example.com")

	// Assert
	if err != nil {
		t.Error(err)
	}
}
