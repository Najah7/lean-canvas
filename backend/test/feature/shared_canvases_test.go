package feature_test

import (
	"net/http"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestGetSharedCanvas(t *testing.T) {
	tests := []struct {
		name   string
		input  testutil.Request
		output testutil.Response
	}{
		{
			name:   "shared canvas without signing in",
			input:  testutil.Request{Method: http.MethodGet, Path: "/api/v1/shared-canvases?token=share-token"},
			output: testutil.Response{Status: http.StatusOK, Body: `{"id": "canvas-id", "title": "My idea", "kind": "lean", "frame": "oak", "blocks": {"problem": "new", "customerSegments": "", "uniqueValueProposition": "", "solution": "", "channels": "", "revenueStreams": "", "costStructure": "", "keyMetrics": "", "unfairAdvantage": "", "existingAlternatives": "", "earlyAdopters": "", "highLevelConcept": "", "keyPartners": "", "keyActivities": "", "keyResources": "", "customerRelationships": ""}, "updatedAt": "<time>"}`},
		},
		{
			name:   "unknown token",
			input:  testutil.Request{Method: http.MethodGet, Path: "/api/v1/shared-canvases?token=unknown"},
			output: testutil.Response{Status: http.StatusNotFound, Body: `{"error": "canvas not found"}`},
		},
		{
			name:   "no token",
			input:  testutil.Request{Method: http.MethodGet, Path: "/api/v1/shared-canvases"},
			output: testutil.Response{Status: http.StatusNotFound, Body: `{"error": "canvas not found"}`},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := testutil.NewServer(t)
			testutil.SeedCanvasTestData(t)
			testutil.SeedSharedCanvasTestData(t)

			// Act
			res, body := testutil.Send(t, sut, tt.input.Method, tt.input.Path, tt.input.Body)

			// Assert
			testutil.AssertResponse(t, res, body, tt.output)
		})
	}
}
