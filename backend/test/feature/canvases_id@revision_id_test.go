package feature_test

import (
	"net/http"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestGetRevision(t *testing.T) {
	tests := []struct {
		name   string
		input  testutil.Request
		output testutil.Response
	}{
		{
			name:   "found",
			input:  testutil.Request{Method: http.MethodGet, Path: "/api/v1/canvases/canvas-id@revision-id", Body: ``},
			output: testutil.Response{Status: http.StatusOK, Body: `{"id": "canvas-id", "revisionId": "revision-id", "title": "My idea", "frame": "oak", "blocks": {"problem": "old", "customerSegments": "", "uniqueValueProposition": "", "solution": "", "channels": "", "revenueStreams": "", "costStructure": "", "keyMetrics": "", "unfairAdvantage": "", "existingAlternatives": "", "earlyAdopters": "", "highLevelConcept": "", "keyPartners": "", "keyActivities": "", "keyResources": "", "customerRelationships": ""}, "createdAt": "<time>"}`},
		},
		{
			name:   "unknown revision",
			input:  testutil.Request{Method: http.MethodGet, Path: "/api/v1/canvases/canvas-id@unknown", Body: ``},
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
