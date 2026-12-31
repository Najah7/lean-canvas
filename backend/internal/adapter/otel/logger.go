package otel

import (
	"log/slog"
	"os"
)

// Used until Setup has run, and for what cannot go through OTLP.
func NewStdoutLogger() *slog.Logger {
	return slog.New(newStdoutHandler(os.Stdout))
}
