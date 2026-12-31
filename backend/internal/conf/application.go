package conf

type ApplicationConf struct {
	Server    ServerConfig
	Database  DatabaseConfig
	Telemetry TelemetryConfig
	Turnstile TurnstileConfig
}

func Load() (ApplicationConf, error) {
	database, err := loadDatabase()
	if err != nil {
		return ApplicationConf{}, err
	}
	return ApplicationConf{Server: loadServer(), Database: database, Telemetry: loadTelemetry(), Turnstile: loadTurnstile()}, nil
}
