package feature_test

import (
	"net/http"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestRevertCanvas(t *testing.T) {
	tests := []struct {
		name   string
		input  testutil.Request
		output testutil.Response
	}{
		{
			name:   "reverted",
			input:  testutil.Request{Method: http.MethodPost, Path: "/api/v1/canvases/canvas-id/revisions/revision-id:revert", Body: ``},
			output: testutil.Response{Status: http.StatusNoContent},
		},
		{
			name:   "unknown revision",
			input:  testutil.Request{Method: http.MethodPost, Path: "/api/v1/canvases/canvas-id/revisions/unknown:revert", Body: ``},
			output: testutil.Response{Status: http.StatusNotFound, Body: `{"error": "revision not found"}`},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := testutil.NewServer(t)
			cookie := testutil.SeedCanvasTestData(t)

			// Act
			res, body := testutil.Send(t, sut, tt.input.Method, tt.input.Path, tt.input.Body, cookie)

			// Assert
			testutil.AssertResponse(t, res, body, tt.output)
		})
	}
}
