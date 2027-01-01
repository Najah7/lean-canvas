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
			output: testutil.Response{Status: http.StatusOK, Body: `{"id": "canvas-id", "title": "My idea", "kind": "lean", "frame": "oak", "blocks": {"problem": "new", "customerSegments": "", "uniqueValueProposition": "", "solution": "", "channels": "", "revenueStreams": "", "costStructure": "", "keyMetrics": "", "unfairAdvantage": "", "existingAlternatives": "", "earlyAdopters": "", "highLevelConcept": "", "keyPartners": "", "keyActivities": "", "keyResources": "", "customerRelationships": ""}, "createdAt": "<time>", "updatedAt": "<time>", "lastOpenedAt": "<time>"}`},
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
			name:   "every kind of field",
			input:  testutil.Request{Method: http.MethodPatch, Path: "/api/v1/canvases/canvas-id", Body: `{"title": "t", "frame": "gold", "blocks": {"solution": "s"}}`},
			output: testutil.Response{Status: http.StatusOK, Body: `{"id": "canvas-id", "title": "t", "kind": "lean", "frame": "gold", "blocks": {"problem": "new", "customerSegments": "", "uniqueValueProposition": "", "solution": "s", "channels": "", "revenueStreams": "", "costStructure": "", "keyMetrics": "", "unfairAdvantage": "", "existingAlternatives": "", "earlyAdopters": "", "highLevelConcept": "", "keyPartners": "", "keyActivities": "", "keyResources": "", "customerRelationships": ""}, "createdAt": "<time>", "updatedAt": "<time>", "lastOpenedAt": "<time>"}`},
		},
		{
			name:   "title only",
			input:  testutil.Request{Method: http.MethodPatch, Path: "/api/v1/canvases/canvas-id", Body: `{"title": "t"}`},
			output: testutil.Response{Status: http.StatusOK, Body: `{"id": "canvas-id", "title": "t", "kind": "lean", "frame": "oak", "blocks": {"problem": "new", "customerSegments": "", "uniqueValueProposition": "", "solution": "", "channels": "", "revenueStreams": "", "costStructure": "", "keyMetrics": "", "unfairAdvantage": "", "existingAlternatives": "", "earlyAdopters": "", "highLevelConcept": "", "keyPartners": "", "keyActivities": "", "keyResources": "", "customerRelationships": ""}, "createdAt": "<time>", "updatedAt": "<time>", "lastOpenedAt": "<time>"}`},
		},
		{
			name:   "cleared block",
			input:  testutil.Request{Method: http.MethodPatch, Path: "/api/v1/canvases/canvas-id", Body: `{"blocks": {"problem": ""}}`},
			output: testutil.Response{Status: http.StatusOK, Body: `{"id": "canvas-id", "title": "My idea", "kind": "lean", "frame": "oak", "blocks": {"problem": "", "customerSegments": "", "uniqueValueProposition": "", "solution": "", "channels": "", "revenueStreams": "", "costStructure": "", "keyMetrics": "", "unfairAdvantage": "", "existingAlternatives": "", "earlyAdopters": "", "highLevelConcept": "", "keyPartners": "", "keyActivities": "", "keyResources": "", "customerRelationships": ""}, "createdAt": "<time>", "updatedAt": "<time>", "lastOpenedAt": "<time>"}`},
		},
		{
			name:   "unknown frame",
			input:  testutil.Request{Method: http.MethodPatch, Path: "/api/v1/canvases/canvas-id", Body: `{"frame": "steel"}`},
			output: testutil.Response{Status: http.StatusBadRequest, Body: `{"error": "frame must be walnut, gold or oak"}`},
		},
		{
			name:   "misspelled block",
			input:  testutil.Request{Method: http.MethodPatch, Path: "/api/v1/canvases/canvas-id", Body: `{"blocks": {"problme": "p"}}`},
			output: testutil.Response{Status: http.StatusBadRequest, Body: `{"error": "invalid request body"}`},
		},
		{
			name:   "unknown canvas",
			input:  testutil.Request{Method: http.MethodPatch, Path: "/api/v1/canvases/unknown", Body: `{"title": "t"}`},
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

func TestGetSomeoneElsesCanvas(t *testing.T) {
	// Arrange
	sut := testutil.NewServer(t)
	testutil.SeedCanvasTestData(t)
	other := testutil.SeedOtherUserTestData(t)
	output := testutil.Response{Status: http.StatusNotFound, Body: `{"error": "canvas not found"}`}

	// Act
	res, body := testutil.Send(t, sut, http.MethodGet, "/api/v1/canvases/canvas-id", "", other)

	// Assert
	testutil.AssertResponse(t, res, body, output)
}

func TestUpdateCanvasRatelimit(t *testing.T) {
	// Arrange
	sut := testutil.NewServer(t)
	cookie := testutil.SeedCanvasTestData(t)
	testutil.SeedExceededRatelimitTestData(t)
	output := testutil.Response{Status: http.StatusTooManyRequests, Body: `{"error": "too many requests"}`}

	// Act
	res, body := testutil.Send(t, sut, http.MethodPatch, "/api/v1/canvases/canvas-id", `{"title": "t"}`, cookie)

	// Assert
	testutil.AssertResponse(t, res, body, output)
}
