package otel

import (
	"context"
	"io"
	"log/slog"
	"slices"

	"go.opentelemetry.io/otel/trace"
)

type stdoutHandler struct {
	json slog.Handler
	// Applies what WithAttrs and WithGroup added, which the JSON handler cannot do itself
	// without also moving the trace IDs into the group.
	nest func(attrs []slog.Attr) []slog.Attr
}

// The fields follow the OpenTelemetry log data model, except that the severity and the body are
// named severity and message, which are the keys Cloud Logging recognizes.
func newStdoutHandler(w io.Writer) slog.Handler {
	return stdoutHandler{
		json: slog.NewJSONHandler(w, &slog.HandlerOptions{ReplaceAttr: renameRootKeys}),
		nest: func(attrs []slog.Attr) []slog.Attr { return attrs },
	}
}

func renameRootKeys(groups []string, attr slog.Attr) slog.Attr {
	if len(groups) > 0 {
		return attr
	}
	switch attr.Key {
	case slog.TimeKey:
		attr.Key = "timestamp"
	case slog.LevelKey:
		attr.Key = "severity"
	case slog.MessageKey:
		attr.Key = "message"
	}
	return attr
}

func (h stdoutHandler) Enabled(ctx context.Context, level slog.Level) bool {
	return h.json.Enabled(ctx, level)
}

func (h stdoutHandler) Handle(ctx context.Context, record slog.Record) error {
	out := slog.NewRecord(record.Time, record.Level, record.Message, record.PC)
	if span := trace.SpanContextFromContext(ctx); span.IsValid() {
		out.AddAttrs(
			slog.String("trace_id", span.TraceID().String()),
			slog.String("span_id", span.SpanID().String()),
			slog.String("trace_flags", span.TraceFlags().String()),
		)
	}
	attrs := make([]slog.Attr, 0, record.NumAttrs())
	record.Attrs(func(attr slog.Attr) bool {
		attrs = append(attrs, attr)
		return true
	})
	out.AddAttrs(slog.Attr{Key: "attributes", Value: slog.GroupValue(h.nest(attrs)...)})
	return h.json.Handle(ctx, out)
}

func (h stdoutHandler) WithAttrs(added []slog.Attr) slog.Handler {
	nest := h.nest
	h.nest = func(attrs []slog.Attr) []slog.Attr {
		return nest(append(slices.Clone(added), attrs...))
	}
	return h
}

func (h stdoutHandler) WithGroup(name string) slog.Handler {
	if name == "" {
		return h
	}
	nest := h.nest
	h.nest = func(attrs []slog.Attr) []slog.Attr {
		return nest([]slog.Attr{{Key: name, Value: slog.GroupValue(attrs...)}})
	}
	return h
}
