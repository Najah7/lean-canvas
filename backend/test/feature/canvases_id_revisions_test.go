package feature_test

import (
	"net/http"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestListRevisions(t *testing.T) {
	tests := []struct {
		name   string
		input  testutil.Request
		output testutil.Response
	}{
		{
			name:   "listed",
			input:  testutil.Request{Method: http.MethodGet, Path: "/api/v1/canvases/canvas-id/revisions", Body: ``},
			output: testutil.Response{Status: http.StatusOK, Body: `{"revisions": [{"id": "revision-id", "createdAt": "<time>", "title": "My idea", "frame": "oak", "blocks": {"problem": "old", "customerSegments": "", "uniqueValueProposition": "", "solution": "", "channels": "", "revenueStreams": "", "costStructure": "", "keyMetrics": "", "unfairAdvantage": "", "existingAlternatives": "", "earlyAdopters": "", "highLevelConcept": "", "keyPartners": "", "keyActivities": "", "keyResources": "", "customerRelationships": ""}}]}`},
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
