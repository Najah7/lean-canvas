package conf

import (
	"testing"
)

func TestLoad(t *testing.T) {
	type env struct{ databaseURL, port, otlpEndpoint string }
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
			},
		},
		{
			name:  "configured port",
			input: env{databaseURL: "postgres://example", port: "9000"},
			output: ApplicationConf{
				Server:   ServerConfig{Port: "9000"},
				Database: DatabaseConfig{URL: "postgres://example"},
			},
		},
		{
			name:  "OTLP endpoint",
			input: env{databaseURL: "postgres://example", port: "8080", otlpEndpoint: "http://localhost:4318"},
			output: ApplicationConf{
				Server:    ServerConfig{Port: "8080"},
				Database:  DatabaseConfig{URL: "postgres://example"},
				Telemetry: TelemetryConfig{OTLPEnabled: true},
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
