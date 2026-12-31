package conf

import "os"

type TurnstileConfig struct {
	// Empty turns the verification off.
	SecretKey string
}

func loadTurnstile() TurnstileConfig {
	return TurnstileConfig{SecretKey: os.Getenv("TURNSTILE_SECRET_KEY")}
}
