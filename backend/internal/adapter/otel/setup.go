package otel

import (
	"context"
	"errors"
	"log/slog"

	"go.opentelemetry.io/contrib/bridges/otelslog"
	"go.opentelemetry.io/otel"
)

// Sets the default logger and the global tracer provider.
// shutdown sends what is still buffered, so call it before the process exits.
func Setup(ctx context.Context, serviceName string, exportOTLP bool) (shutdown func(context.Context) error, err error) {
	// Kept off OTLP, so that a failure to export does not produce another log to export.
	stdout := NewStdoutLogger()
	otel.SetErrorHandler(otel.ErrorHandlerFunc(func(err error) {
		stdout.Error("telemetry failed", slog.String("event.name", "exception"), slog.String("exception.message", err.Error()))
	}))

	res, err := newResource(ctx, serviceName)
	if err != nil {
		return nil, err
	}
	tracerProvider, err := newTracerProvider(ctx, res, exportOTLP)
	if err != nil {
		return nil, err
	}
	otel.SetTracerProvider(tracerProvider)
	if !exportOTLP {
		slog.SetDefault(stdout)
		return tracerProvider.Shutdown, nil
	}

	loggerProvider, err := newLoggerProvider(ctx, res)
	if err != nil {
		return nil, errors.Join(err, tracerProvider.Shutdown(ctx))
	}
	slog.SetDefault(slog.New(slog.NewMultiHandler(
		stdout.Handler(),
		otelslog.NewHandler(serviceName, otelslog.WithLoggerProvider(loggerProvider)),
	)))
	return func(ctx context.Context) error {
		return errors.Join(tracerProvider.Shutdown(ctx), loggerProvider.Shutdown(ctx))
	}, nil
}
