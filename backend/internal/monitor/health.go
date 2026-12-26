package monitor

import (
	"encoding/json"
	"net/http"
)

type HealthResponse struct {
	Status string `json:"status" example:"ok"`
}

// HealthHandler godoc
// @Summary      Health check
// @Description  Returns the health status of the server
// @Tags         monitor
// @Produce      json
// @Success      200  {object}  HealthResponse
// @Router       /monitor/health [get]
func HealthHandler(w http.ResponseWriter, r *http.Request) {
	response := HealthResponse{Status: "ok"}
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(response)
}
