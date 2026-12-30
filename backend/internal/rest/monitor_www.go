package rest

import "net/http"

// @Summary      Health check of the server
// @Description  Returns ok while the server accepts requests. It does not check what the server depends on.
// @Tags         monitor
// @Produce      json
// @Success      200  {object}  HealthResponse
// @Router       /monitor/www [get]
func MonitorWWWHandler(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, HealthResponse{Status: "ok"})
}
