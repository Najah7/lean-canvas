package feature_test

import (
	"net/http"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestRestoreCanvas(t *testing.T) {
	tests := []struct {
		name   string
		input  testutil.Request
		output testutil.Response
	}{
		{
			name:   "not deleted",
			input:  testutil.Request{Method: http.MethodPost, Path: "/api/v1/canvases/canvas-id:restore"},
			output: testutil.Response{Status: http.StatusNotFound, Body: `{"error": "canvas not found"}`},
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

func TestRestoreDeletedCanvas(t *testing.T) {
	// Arrange
	sut := testutil.NewServer(t)
	cookie := testutil.SeedCanvasTestData(t)
	testutil.Send(t, sut, http.MethodDelete, "/api/v1/canvases/canvas-id", "", cookie)
	outputDeleted := testutil.Response{Status: http.StatusNotFound, Body: `{"error": "canvas not found"}`}
	output := testutil.Response{Status: http.StatusNoContent}

	// Act
	resDeleted, bodyDeleted := testutil.Send(t, sut, http.MethodGet, "/api/v1/canvases/canvas-id", "", cookie)
	res, body := testutil.Send(t, sut, http.MethodPost, "/api/v1/canvases/canvas-id:restore", "", cookie)
	resRestored, _ := testutil.Send(t, sut, http.MethodGet, "/api/v1/canvases/canvas-id", "", cookie)

	// Assert
	testutil.AssertResponse(t, resDeleted, bodyDeleted, outputDeleted)
	testutil.AssertResponse(t, res, body, output)
	if resRestored.StatusCode != http.StatusOK {
		t.Errorf("got status %d after restoring", resRestored.StatusCode)
	}
}

func TestRestoreSomeoneElsesCanvas(t *testing.T) {
	// Arrange
	sut := testutil.NewServer(t)
	owner := testutil.SeedCanvasTestData(t)
	other := testutil.SeedOtherUserTestData(t)
	testutil.Send(t, sut, http.MethodDelete, "/api/v1/canvases/canvas-id", "", owner)
	output := testutil.Response{Status: http.StatusNotFound, Body: `{"error": "canvas not found"}`}

	// Act
	res, body := testutil.Send(t, sut, http.MethodPost, "/api/v1/canvases/canvas-id:restore", "", other)

	// Assert
	testutil.AssertResponse(t, res, body, output)
}
