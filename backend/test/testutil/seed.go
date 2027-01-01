package testutil

import (
	"net/http"
	"os"
	"path/filepath"
	"testing"
)

// Seeded directly, so that each endpoint is tested without depending on the others.
func SeedCanvasTestData(t *testing.T) *http.Cookie {
	t.Helper()
	seed(t, "canvas.sql")
	return &http.Cookie{Name: "session_id", Value: "existing-session"}
}

// Adds canvases to page through. Call it after SeedCanvasTestData.
func SeedCanvasPageTestData(t *testing.T) {
	t.Helper()
	seed(t, "canvas_pages.sql")
}

// Shares the canvas of SeedCanvasTestData. Call it after that.
func SeedSharedCanvasTestData(t *testing.T) {
	t.Helper()
	seed(t, "shared_canvas.sql")
}

// Signs in a user who owns nothing. Call it after SeedCanvasTestData.
func SeedOtherUserTestData(t *testing.T) *http.Cookie {
	t.Helper()
	seed(t, "other_user.sql")
	return &http.Cookie{Name: "session_id", Value: "other-session"}
}

func seed(t *testing.T, name string) {
	t.Helper()
	root, err := rootDir()
	if err != nil {
		t.Fatal(err)
	}
	query, err := os.ReadFile(filepath.Join(root, "test", "seeds", name))
	if err != nil {
		t.Fatal(err)
	}
	Exec(t, string(query))
}

// Uses up every rate limit of the user of SeedCanvasTestData. Call it after that.
func SeedExceededRatelimitTestData(t *testing.T) {
	t.Helper()
	seed(t, "ratelimit_exceeded.sql")
}

// Like SeedExceededRatelimitTestData, but the window has ended.
func SeedExpiredRatelimitTestData(t *testing.T) {
	t.Helper()
	seed(t, "ratelimit_expired.sql")
}

// A user who signs in with "registered@example.com" and "password123".
func SeedRegisteredUserTestData(t *testing.T) {
	t.Helper()
	seed(t, "registered_user.sql")
}

// Signups waiting for their tokens. Call it after SeedRegisteredUserTestData to have one that is registered meanwhile.
func SeedPendingSignupTestData(t *testing.T) {
	t.Helper()
	seed(t, "pending_signup.sql")
}
