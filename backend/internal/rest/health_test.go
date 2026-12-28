package rest_test

import (
	"net/http"
	"testing"
)

func TestHealth(t *testing.T) {
	// Arrange
	sut := newServer(t)
	output := response{status: http.StatusOK, body: `{"status":"ok"}`}

	// Act
	res, body := send(t, sut, http.MethodGet, "/api/v1/monitor/health", "")

	// Assert
	assertResponse(t, res, body, output)
}
