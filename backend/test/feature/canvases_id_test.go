package feature_test

import (
	"net/http"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestGetCanvas(t *testing.T) {
	tests := []struct {
		name   string
		input  testutil.Request
		output testutil.Response
	}{
		{
			name:   "found",
			input:  testutil.Request{Method: http.MethodGet, Path: "/api/v1/canvases/canvas-id", Body: ``},
			output: testutil.Response{Status: http.StatusOK, Body: `{"id": "canvas-id", "title": "My idea", "frame": "oak", "blocks": {"problem": "new", "customerSegments": "", "uniqueValueProposition": "", "solution": "", "channels": "", "revenueStreams": "", "costStructure": "", "keyMetrics": "", "unfairAdvantage": "", "existingAlternatives": "", "earlyAdopters": "", "highLevelConcept": ""}, "createdAt": "<time>", "updatedAt": "<time>", "lastOpenedAt": "<time>"}`},
		},
		{
			name:   "unknown canvas",
			input:  testutil.Request{Method: http.MethodGet, Path: "/api/v1/canvases/unknown", Body: ``},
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

func TestUpdateCanvas(t *testing.T) {
	tests := []struct {
		name   string
		input  testutil.Request
		output testutil.Response
	}{
		{
			name:   "updated",
			input:  testutil.Request{Method: http.MethodPut, Path: "/api/v1/canvases/canvas-id", Body: `{"title": "t", "frame": "gold", "blocks": {"solution": "s"}}`},
			output: testutil.Response{Status: http.StatusOK, Body: `{"id": "canvas-id", "title": "t", "frame": "gold", "blocks": {"problem": "", "customerSegments": "", "uniqueValueProposition": "", "solution": "s", "channels": "", "revenueStreams": "", "costStructure": "", "keyMetrics": "", "unfairAdvantage": "", "existingAlternatives": "", "earlyAdopters": "", "highLevelConcept": ""}, "createdAt": "<time>", "updatedAt": "<time>", "lastOpenedAt": "<time>"}`},
		},
		{
			name:   "unknown canvas",
			input:  testutil.Request{Method: http.MethodPut, Path: "/api/v1/canvases/unknown", Body: `{"frame": "gold", "blocks": {}}`},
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

func TestDeleteCanvas(t *testing.T) {
	tests := []struct {
		name   string
		input  testutil.Request
		output testutil.Response
	}{
		{
			name:   "deleted",
			input:  testutil.Request{Method: http.MethodDelete, Path: "/api/v1/canvases/canvas-id", Body: ``},
			output: testutil.Response{Status: http.StatusNoContent, Body: ``},
		},
		{
			name:   "unknown canvas",
			input:  testutil.Request{Method: http.MethodDelete, Path: "/api/v1/canvases/unknown", Body: ``},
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
