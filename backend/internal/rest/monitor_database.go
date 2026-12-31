package rest

import (
	"context"
	"log/slog"
	"net/http"
	"time"
)

// Long enough for a suspended Neon compute to wake up, and short enough that an unreachable database is reported rather than waited for.
const databasePingTimeout = 5 * time.Second

type Pinger interface {
	Ping(ctx context.Context) error
}

type MonitorDatabaseHandler struct {
	database Pinger
}

func NewMonitorDatabaseHandler(database Pinger) *MonitorDatabaseHandler {
	return &MonitorDatabaseHandler{database: database}
}

// @Summary      Health check of the database
// @Description  Returns ok when the server can connect to the database
// @Tags         monitor
// @Produce      json
// @Success      200  {object}  HealthResponse
// @Failure      503  {object}  ErrorResponse
// @Router       /monitor/database [get]
func (h *MonitorDatabaseHandler) Handle(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithTimeout(r.Context(), databasePingTimeout)
	defer cancel()

	if err := h.database.Ping(ctx); err != nil {
		slog.ErrorContext(r.Context(), "database ping failed", slog.String("event.name", "exception"), slog.String("exception.message", err.Error()))
		WriteErrorMessage(w, http.StatusServiceUnavailable, "database unavailable")
		return
	}
	writeJSON(w, http.StatusOK, HealthResponse{Status: "ok"})
}
