package feature_test

import (
	"net/http"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestMonitorDatabase(t *testing.T) {
	// Arrange
	sut := testutil.NewServer(t)
	output := testutil.Response{Status: http.StatusOK, Body: `{"status":"ok"}`}

	// Act
	res, body := testutil.Send(t, sut, http.MethodGet, "/api/v1/monitor/health/database", "")

	// Assert
	testutil.AssertResponse(t, res, body, output)
}
