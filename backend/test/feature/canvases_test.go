package feature_test

import (
	"encoding/json"
	"net/http"
	"net/url"
	"slices"
	"strings"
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
			output: testutil.Response{Status: http.StatusCreated, Body: `{"id": "<ulid>", "title": "t", "kind": "lean", "frame": "gold", "blocks": {"problem": "p", "customerSegments": "", "uniqueValueProposition": "", "solution": "", "channels": "", "revenueStreams": "", "costStructure": "", "keyMetrics": "", "unfairAdvantage": "", "existingAlternatives": "", "earlyAdopters": "", "highLevelConcept": "", "keyPartners": "", "keyActivities": "", "keyResources": "", "customerRelationships": ""}, "createdAt": "<time>", "updatedAt": "<time>", "lastOpenedAt": "<time>"}`},
		},
		{
			name:   "business model canvas created",
			input:  testutil.Request{Method: http.MethodPost, Path: "/api/v1/canvases", Body: `{"title": "t", "kind": "business", "frame": "gold", "blocks": {"keyPartners": "p"}}`},
			output: testutil.Response{Status: http.StatusCreated, Body: `{"id": "<ulid>", "title": "t", "kind": "business", "frame": "gold", "blocks": {"problem": "", "customerSegments": "", "uniqueValueProposition": "", "solution": "", "channels": "", "revenueStreams": "", "costStructure": "", "keyMetrics": "", "unfairAdvantage": "", "existingAlternatives": "", "earlyAdopters": "", "highLevelConcept": "", "keyPartners": "p", "keyActivities": "", "keyResources": "", "customerRelationships": ""}, "createdAt": "<time>", "updatedAt": "<time>", "lastOpenedAt": "<time>"}`},
		},
		{
			name:   "block of another type",
			input:  testutil.Request{Method: http.MethodPost, Path: "/api/v1/canvases", Body: `{"kind": "business", "frame": "gold", "blocks": {"problem": "p"}}`},
			output: testutil.Response{Status: http.StatusBadRequest, Body: `{"error": "problem: the kind of the canvas has no such block"}`},
		},
		{
			name:   "unknown type",
			input:  testutil.Request{Method: http.MethodPost, Path: "/api/v1/canvases", Body: `{"kind": "other", "frame": "gold", "blocks": {}}`},
			output: testutil.Response{Status: http.StatusBadRequest, Body: `{"error": "kind must be lean or business"}`},
		},
		{
			name:   "unknown block",
			input:  testutil.Request{Method: http.MethodPost, Path: "/api/v1/canvases", Body: `{"frame": "gold", "blocks": {"unknown": "x"}}`},
			output: testutil.Response{Status: http.StatusBadRequest, Body: `{"error": "invalid request body"}`},
		},
		{
			name:   "block too long",
			input:  testutil.Request{Method: http.MethodPost, Path: "/api/v1/canvases", Body: `{"frame": "gold", "blocks": {"problem": "` + strings.Repeat("a", 501) + `"}}`},
			output: testutil.Response{Status: http.StatusBadRequest, Body: `{"error": "problem: must be at most 500 characters long"}`},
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
			output: testutil.Response{Status: http.StatusOK, Body: `{"canvases": [{"id": "canvas-id", "title": "My idea", "kind": "lean", "frame": "oak", "blocks": {"problem": "new", "customerSegments": "", "uniqueValueProposition": "", "solution": "", "channels": "", "revenueStreams": "", "costStructure": "", "keyMetrics": "", "unfairAdvantage": "", "existingAlternatives": "", "earlyAdopters": "", "highLevelConcept": "", "keyPartners": "", "keyActivities": "", "keyResources": "", "customerRelationships": ""}, "createdAt": "<time>", "updatedAt": "<time>", "lastOpenedAt": "<time>"}]}`},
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

func TestListCanvasesByPage(t *testing.T) {
	// The canvas of the basic seed was opened when the test started, so it is the newest.
	tests := []struct {
		name   string
		input  string
		output []string
	}{
		{name: "by opening time", input: "limit=2", output: []string{"canvas-id", "page-a", "page-c", "page-b", "page-d"}},
		{name: "by name, blank last", input: "sort=name&limit=1", output: []string{"page-b", "page-a", "page-d", "canvas-id", "page-c"}},
		{name: "search", input: "q=BOX&limit=1", output: []string{"page-a", "page-d"}},
		{name: "search and name", input: "q=box&sort=name&limit=1", output: []string{"page-a", "page-d"}},
		{name: "wildcards are plain characters", input: "q=" + url.QueryEscape("0%"), output: []string{"page-b"}},
		{name: "underscore is a plain character", input: "q=_", output: []string{}},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := testutil.NewServer(t)
			cookie := testutil.SeedCanvasTestData(t)
			testutil.SeedCanvasPageTestData(t)

			// Act
			ids := []string{}
			token := ""
			// Bounded, so that a token that does not advance fails instead of looping.
			for range 10 {
				res, body := testutil.Send(t, sut, http.MethodGet, "/api/v1/canvases?"+tt.input+"&pageToken="+token, "", cookie)
				var page struct {
					Canvases      []struct{ ID string }
					NextPageToken string
				}
				if err := json.Unmarshal([]byte(body), &page); err != nil || res.StatusCode != http.StatusOK {
					t.Fatalf("got %d %s", res.StatusCode, body)
				}
				for _, canvas := range page.Canvases {
					ids = append(ids, canvas.ID)
				}
				if token = page.NextPageToken; token == "" {
					break
				}
			}

			// Assert
			if !slices.Equal(ids, tt.output) {
				t.Errorf("got %v, want %v", ids, tt.output)
			}
		})
	}
}

func TestListCanvasesWithInvalidQuery(t *testing.T) {
	tests := []struct {
		name   string
		input  string
		output testutil.Response
	}{
		{name: "unknown sort", input: "sort=size", output: testutil.Response{Status: http.StatusBadRequest, Body: `{"error": "sort must be opened or name"}`}},
		{name: "limit that is not a number", input: "limit=all", output: testutil.Response{Status: http.StatusBadRequest, Body: `{"error": "limit must be between 1 and 100"}`}},
		{name: "broken token", input: "pageToken=broken", output: testutil.Response{Status: http.StatusBadRequest, Body: `{"error": "invalid page token"}`}},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := testutil.NewServer(t)
			cookie := testutil.SeedCanvasTestData(t)

			// Act
			res, body := testutil.Send(t, sut, http.MethodGet, "/api/v1/canvases?"+tt.input, "", cookie)

			// Assert
			testutil.AssertResponse(t, res, body, tt.output)
		})
	}
}

func TestCreateCanvasRatelimit(t *testing.T) {
	tests := []struct {
		name   string
		seed   func(t *testing.T)
		output int
	}{
		{name: "used up", seed: testutil.SeedExceededRatelimitTestData, output: http.StatusTooManyRequests},
		{name: "window ended", seed: testutil.SeedExpiredRatelimitTestData, output: http.StatusCreated},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := testutil.NewServer(t)
			cookie := testutil.SeedCanvasTestData(t)
			tt.seed(t)

			// Act
			res, body := testutil.Send(t, sut, http.MethodPost, "/api/v1/canvases", `{"frame": "gold", "blocks": {}}`, cookie)

			// Assert
			if res.StatusCode != tt.output {
				t.Errorf("status = %d, want %d: %s", res.StatusCode, tt.output, body)
			}
		})
	}
}
