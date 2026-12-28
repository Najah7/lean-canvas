package feature_test

import (
	"net/http"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestCreateCanvas(t *testing.T) {
	tests := []struct {
		name   string
		input  testutil.Request
		output testutil.Response
	}{
		{
			name:   "created",
			input:  testutil.Request{Method: http.MethodPost, Path: "/api/v1/canvases", Body: `{"title": "t", "frame": "gold", "blocks": {"problem": "p"}}`},
			output: testutil.Response{Status: http.StatusCreated, Body: `{"id": "<ulid>", "title": "t", "frame": "gold", "blocks": {"problem": "p", "customerSegments": "", "uniqueValueProposition": "", "solution": "", "channels": "", "revenueStreams": "", "costStructure": "", "keyMetrics": "", "unfairAdvantage": "", "existingAlternatives": "", "earlyAdopters": "", "highLevelConcept": ""}, "createdAt": "<time>", "updatedAt": "<time>", "lastOpenedAt": "<time>"}`},
		},
		{
			name:   "unknown block",
			input:  testutil.Request{Method: http.MethodPost, Path: "/api/v1/canvases", Body: `{"frame": "gold", "blocks": {"unknown": "x"}}`},
			output: testutil.Response{Status: http.StatusBadRequest, Body: `{"error": "invalid request body"}`},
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

func TestListCanvases(t *testing.T) {
	tests := []struct {
		name   string
		input  testutil.Request
		output testutil.Response
	}{
		{
			name:   "listed",
			input:  testutil.Request{Method: http.MethodGet, Path: "/api/v1/canvases", Body: ``},
			output: testutil.Response{Status: http.StatusOK, Body: `{"canvases": [{"id": "canvas-id", "title": "My idea", "frame": "oak", "blocks": {"problem": "new", "customerSegments": "", "uniqueValueProposition": "", "solution": "", "channels": "", "revenueStreams": "", "costStructure": "", "keyMetrics": "", "unfairAdvantage": "", "existingAlternatives": "", "earlyAdopters": "", "highLevelConcept": ""}, "createdAt": "<time>", "updatedAt": "<time>", "lastOpenedAt": "<time>"}]}`},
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
