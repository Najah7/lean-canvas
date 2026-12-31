package conf

import (
	"testing"
)

func TestLoad(t *testing.T) {
	type env struct{ databaseURL, port, otlpEndpoint, smtpHost, smtpPort, mailFrom, appOrigin string }
	tests := []struct {
		name      string
		input     env
		output    ApplicationConf
		outputErr bool
	}{
		{
			name:  "default port",
			input: env{databaseURL: "postgres://example", port: ""},
			output: ApplicationConf{
				Server:   ServerConfig{Port: "8080"},
				Database: DatabaseConfig{URL: "postgres://example"},
				Mail:     MailConfig{Port: "587", From: "Lean Canvas <no-reply@lean-canvas.jp>"},
				App:      AppConfig{Origin: "http://localhost:3000"},
			},
		},
		{
			name:  "configured port",
			input: env{databaseURL: "postgres://example", port: "9000"},
			output: ApplicationConf{
				Server:   ServerConfig{Port: "9000"},
				Database: DatabaseConfig{URL: "postgres://example"},
				Mail:     MailConfig{Port: "587", From: "Lean Canvas <no-reply@lean-canvas.jp>"},
				App:      AppConfig{Origin: "http://localhost:3000"},
			},
		},
		{
			name:  "OTLP endpoint",
			input: env{databaseURL: "postgres://example", port: "8080", otlpEndpoint: "http://localhost:4318"},
			output: ApplicationConf{
				Server:    ServerConfig{Port: "8080"},
				Database:  DatabaseConfig{URL: "postgres://example"},
				Telemetry: TelemetryConfig{OTLPEnabled: true},
				Mail:      MailConfig{Port: "587", From: "Lean Canvas <no-reply@lean-canvas.jp>"},
				App:       AppConfig{Origin: "http://localhost:3000"},
			},
		},
		{
			name:  "configured mail",
			input: env{databaseURL: "postgres://example", smtpHost: "localhost", smtpPort: "1025", mailFrom: "Example <a@example.com>", appOrigin: "https://example.com/"},
			output: ApplicationConf{
				Server:   ServerConfig{Port: "8080"},
				Database: DatabaseConfig{URL: "postgres://example"},
				Mail:     MailConfig{Host: "localhost", Port: "1025", From: "Example <a@example.com>"},
				App:      AppConfig{Origin: "https://example.com"},
			},
		},
		{
			name:      "no database URL",
			input:     env{databaseURL: "", port: "8080"},
			output:    ApplicationConf{},
			outputErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			t.Setenv("DATABASE_URL", tt.input.databaseURL)
			t.Setenv("PORT", tt.input.port)
			t.Setenv("OTEL_EXPORTER_OTLP_ENDPOINT", tt.input.otlpEndpoint)
			t.Setenv("TURNSTILE_SECRET_KEY", "")
			t.Setenv("SMTP_HOST", tt.input.smtpHost)
			t.Setenv("SMTP_PORT", tt.input.smtpPort)
			t.Setenv("SMTP_USERNAME", "")
			t.Setenv("SMTP_PASSWORD", "")
			t.Setenv("MAIL_FROM", tt.input.mailFrom)
			t.Setenv("APP_ORIGIN", tt.input.appOrigin)
			sut := Load

			// Act
			got, err := sut()

			// Assert
			if (err != nil) != tt.outputErr || got != tt.output {
				t.Errorf("got %+v, %v; want %+v, error %v", got, err, tt.output, tt.outputErr)
			}
		})
	}
}
