package otel

import (
	"bytes"
	"context"
	"encoding/json"
	"log/slog"
	"reflect"
	"testing"

	"go.opentelemetry.io/otel/trace"
)

func TestStdoutHandler(t *testing.T) {
	type record struct {
		ctx context.Context
		log func(ctx context.Context, logger *slog.Logger)
	}
	tests := []struct {
		name   string
		input  record
		output map[string]any
	}{
		{
			name: "without a span",
			input: record{
				ctx: context.Background(),
				log: func(ctx context.Context, logger *slog.Logger) {
					logger.InfoContext(ctx, "started", slog.Int("server.port", 8080))
				},
			},
			output: map[string]any{
				"severity":   "INFO",
				"message":    "started",
				"attributes": map[string]any{"server.port": float64(8080)},
			},
		},
		{
			name: "with a span",
			input: record{
				ctx: trace.ContextWithSpanContext(context.Background(), trace.NewSpanContext(trace.SpanContextConfig{
					TraceID:    trace.TraceID{1},
					SpanID:     trace.SpanID{2},
					TraceFlags: trace.FlagsSampled,
				})),
				log: func(ctx context.Context, logger *slog.Logger) {
					logger.ErrorContext(ctx, "failed", slog.String("msg", "kept as it is"))
				},
			},
			output: map[string]any{
				"severity":    "ERROR",
				"message":     "failed",
				"trace_id":    "01000000000000000000000000000000",
				"span_id":     "0200000000000000",
				"trace_flags": "01",
				"attributes":  map[string]any{"msg": "kept as it is"},
			},
		},
		{
			name: "with attributes and a group added to the logger",
			input: record{
				ctx: context.Background(),
				log: func(ctx context.Context, logger *slog.Logger) {
					logger.With("a", "1").WithGroup("g").With("b", "2").InfoContext(ctx, "nested", "c", "3")
				},
			},
			output: map[string]any{
				"severity":   "INFO",
				"message":    "nested",
				"attributes": map[string]any{"a": "1", "g": map[string]any{"b": "2", "c": "3"}},
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			var written bytes.Buffer
			sut := newStdoutHandler(&written)

			// Act
			tt.input.log(tt.input.ctx, slog.New(sut))

			// Assert
			var got map[string]any
			if err := json.Unmarshal(written.Bytes(), &got); err != nil {
				t.Fatal(err)
			}
			if got["timestamp"] == nil {
				t.Errorf("got no timestamp in %v", got)
			}
			delete(got, "timestamp")
			if !reflect.DeepEqual(got, tt.output) {
				t.Errorf("got %v; want %v", got, tt.output)
			}
		})
	}
}
