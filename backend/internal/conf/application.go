package conf

import (
	"os"
	"strings"
)

const defaultAppOrigin = "http://localhost:3000"

type ApplicationConf struct {
	Server    ServerConfig
	Database  DatabaseConfig
	Telemetry TelemetryConfig
	Turnstile TurnstileConfig
	Mail      MailConfig
	App       AppConfig
}

type AppConfig struct {
	// Where the web app is served, without a trailing slash.
	Origin string
}

func Load() (ApplicationConf, error) {
	database, err := loadDatabase()
	if err != nil {
		return ApplicationConf{}, err
	}
	return ApplicationConf{Server: loadServer(), Database: database, Telemetry: loadTelemetry(), Turnstile: loadTurnstile(), Mail: loadMail(), App: loadApp()}, nil
}

func loadApp() AppConfig {
	origin := os.Getenv("APP_ORIGIN")
	if origin == "" {
		origin = defaultAppOrigin
	}
	return AppConfig{Origin: strings.TrimRight(origin, "/")}
}
