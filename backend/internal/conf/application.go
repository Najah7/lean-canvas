package conf

type ApplicationConf struct {
	Server    ServerConfig
	Database  DatabaseConfig
	Telemetry TelemetryConfig
}

func Load() (ApplicationConf, error) {
	database, err := loadDatabase()
	if err != nil {
		return ApplicationConf{}, err
	}
	return ApplicationConf{Server: loadServer(), Database: database, Telemetry: loadTelemetry()}, nil
}
