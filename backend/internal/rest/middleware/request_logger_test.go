package middleware

import (
	"bytes"
	"encoding/json"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"reflect"
	"testing"
)

func TestRequestLogger(t *testing.T) {
	type output struct {
		status int
		events []string
		userID any
	}
	tests := []struct {
		name   string
		input  http.HandlerFunc
		output output
	}{
		{
			name: "signed in",
			input: func(w http.ResponseWriter, r *http.Request) {
				recordUserID(r.Context(), "user-1")
				w.WriteHeader(http.StatusCreated)
			},
			output: output{status: http.StatusCreated, events: []string{"http.request", "http.response"}, userID: "user-1"},
		},
		{
			name: "body without a status",
			input: func(w http.ResponseWriter, r *http.Request) {
				_, _ = w.Write([]byte("ok"))
			},
			output: output{status: http.StatusOK, events: []string{"http.request", "http.response"}},
		},
		{
			name: "panic",
			input: func(w http.ResponseWriter, r *http.Request) {
				panic("boom")
			},
			output: output{status: http.StatusInternalServerError, events: []string{"http.request", "exception", "http.response"}},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			var written bytes.Buffer
			previous := slog.Default()
			slog.SetDefault(slog.New(slog.NewJSONHandler(&written, nil)))
			t.Cleanup(func() { slog.SetDefault(previous) })
			recoverer := NewRecoverer(func(w http.ResponseWriter, status int, _ string) { w.WriteHeader(status) })
			sut := NewRequestLogger(func(*http.Request) string { return "/path" })
			response := httptest.NewRecorder()

			// Act
			sut.Middleware(recoverer.Middleware(tt.input)).ServeHTTP(response, httptest.NewRequest(http.MethodGet, "/path", nil))

			// Assert
			got := output{status: response.Code}
			for decoder := json.NewDecoder(&written); decoder.More(); {
				var record map[string]any
				if err := decoder.Decode(&record); err != nil {
					t.Fatal(err)
				}
				got.events = append(got.events, record["event.name"].(string))
				if record["event.name"] == "http.response" {
					got.userID = record["user.id"]
					if record["http.response.status_code"] != float64(tt.output.status) {
						t.Errorf("logged status %v; want %d", record["http.response.status_code"], tt.output.status)
					}
				}
			}
			if !reflect.DeepEqual(got, tt.output) {
				t.Errorf("got %+v; want %+v", got, tt.output)
			}
		})
	}
}
