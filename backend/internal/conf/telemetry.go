package conf

import "os"

type TelemetryConfig struct {
	// The exporters read the endpoint and the headers from the standard OTEL_* variables themselves,
	// so only whether to export is decided here.
	OTLPEnabled bool
}

func loadTelemetry() TelemetryConfig {
	return TelemetryConfig{OTLPEnabled: os.Getenv("OTEL_EXPORTER_OTLP_ENDPOINT") != ""}
}
