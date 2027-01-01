package feature_test

import (
	"net/http"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestOpenCanvas(t *testing.T) {
	tests := []struct {
		name   string
		input  testutil.Request
		output testutil.Response
	}{
		{
			name:   "opened",
			input:  testutil.Request{Method: http.MethodPost, Path: "/api/v1/canvases/canvas-id:open"},
			output: testutil.Response{Status: http.StatusOK, Body: `{"id": "canvas-id", "title": "My idea", "kind": "lean", "frame": "oak", "blocks": {"problem": "new", "customerSegments": "", "uniqueValueProposition": "", "solution": "", "channels": "", "revenueStreams": "", "costStructure": "", "keyMetrics": "", "unfairAdvantage": "", "existingAlternatives": "", "earlyAdopters": "", "highLevelConcept": "", "keyPartners": "", "keyActivities": "", "keyResources": "", "customerRelationships": ""}, "createdAt": "<time>", "updatedAt": "<time>", "lastOpenedAt": "<time>"}`},
		},
		{
			name:   "unknown canvas",
			input:  testutil.Request{Method: http.MethodPost, Path: "/api/v1/canvases/unknown:open"},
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
