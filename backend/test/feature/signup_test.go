package feature_test

import (
	"net/http"
	"strconv"
	"sync"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestSignup(t *testing.T) {
	tests := []struct {
		name   string
		input  string
		output testutil.Response
	}{
		{
			name:  "accepted",
			input: `{"email":"new@example.com"}`,
			output: testutil.Response{
				Status: http.StatusAccepted,
			},
		},
		{
			name:  "registered email",
			input: `{"email":"registered@example.com"}`,
			output: testutil.Response{
				Status: http.StatusAccepted,
			},
		},
		{
			name:  "malformed body",
			input: `{`,
			output: testutil.Response{
				Status: http.StatusBadRequest,
				Body:   `{"error":"invalid request body"}`,
			},
		},
		{
			name:  "invalid email",
			input: `{"email":"example.com"}`,
			output: testutil.Response{
				Status: http.StatusBadRequest,
				Body:   `{"error":"invalid email syntax"}`,
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := testutil.NewServer(t)
			testutil.SeedRegisteredUserTestData(t)

			// Act
			res, body := testutil.Send(t, sut, http.MethodPost, "/api/v1/signup", tt.input)

			// Assert
			testutil.AssertResponse(t, res, body, tt.output)
		})
	}
}

func TestSignupAgainTooSoon(t *testing.T) {
	tests := []struct {
		name  string
		input string
	}{
		{name: "new email", input: `{"email":"new@example.com"}`},
		{name: "registered email", input: `{"email":"registered@example.com"}`},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := testutil.NewServer(t)
			testutil.SeedRegisteredUserTestData(t)
			testutil.Send(t, sut, http.MethodPost, "/api/v1/signup", tt.input)

			// Act
			res, body := testutil.Send(t, sut, http.MethodPost, "/api/v1/signup", tt.input)

			// Assert
			testutil.AssertResponse(t, res, body, testutil.Response{
				Status: http.StatusTooManyRequests,
				Body:   `{"error":"too many requests"}`,
			})
			if seconds, err := strconv.Atoi(res.Header.Get("Retry-After")); err != nil || seconds < 1 || seconds > 60 {
				t.Errorf("got Retry-After %q", res.Header.Get("Retry-After"))
			}
		})
	}
}

func TestSignupAtOnce(t *testing.T) {
	// Arrange
	sut := testutil.NewServer(t)
	statuses := make([]int, 10)

	// Act
	var wg sync.WaitGroup
	for i := range statuses {
		wg.Go(func() {
			res, _ := testutil.Send(t, sut, http.MethodPost, "/api/v1/signup", `{"email":"new@example.com"}`)
			statuses[i] = res.StatusCode
		})
	}
	wg.Wait()

	// Assert
	counts := map[int]int{}
	for _, status := range statuses {
		counts[status]++
	}
	if counts[http.StatusAccepted] != 1 || counts[http.StatusTooManyRequests] != len(statuses)-1 {
		t.Errorf("got statuses %v", statuses)
	}
}
