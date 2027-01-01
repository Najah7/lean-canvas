package conf

import "os"

const (
	// The port of mail submission with STARTTLS.
	defaultSMTPPort = "587"
	defaultMailFrom = "Lean Canvas <no-reply@lean-canvas.jp>"
)

type MailConfig struct {
	// Empty turns sending off.
	Host string
	Port string
	// Empty sends without authentication.
	Username string
	Password string
	From     string
}

func loadMail() MailConfig {
	port := os.Getenv("SMTP_PORT")
	if port == "" {
		port = defaultSMTPPort
	}
	from := os.Getenv("MAIL_FROM")
	if from == "" {
		from = defaultMailFrom
	}
	return MailConfig{Host: os.Getenv("SMTP_HOST"), Port: port, Username: os.Getenv("SMTP_USERNAME"), Password: os.Getenv("SMTP_PASSWORD"), From: from}
}
