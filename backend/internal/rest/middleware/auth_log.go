package middleware

import (
	"context"
	"log/slog"
)

// userID is empty when it is not known.
func LogAuthSuccess(ctx context.Context, event, userID string) {
	logAuth(ctx, event+" succeeded", event, "success", userID)
}

// Emails are left out, so a failure says why but not who.
func LogAuthFailure(ctx context.Context, event, userID string, reason error) {
	logAuth(ctx, event+" rejected", event, "failure", userID, slog.String("auth.failure_reason", reason.Error()))
}

func logAuth(ctx context.Context, message, event, outcome, userID string, extra ...slog.Attr) {
	attrs := append([]slog.Attr{slog.String("event.name", event), slog.String("auth.outcome", outcome)}, extra...)
	if userID != "" {
		attrs = append(attrs, slog.String("user.id", userID))
	}
	slog.LogAttrs(ctx, slog.LevelInfo, message, attrs...)
}
