package testutil

import (
	"encoding/json"
	"net/http"
	"reflect"
	"regexp"
	"testing"
	"time"
)

type Response struct {
	Status int
	// Empty when the response has no body.
	Body   string
	Cookie CookieState
}

var ulidPattern = regexp.MustCompile(`^[0-9A-HJKMNP-TV-Z]{26}$`)

func AssertResponse(t *testing.T, res *http.Response, body string, output Response) {
	t.Helper()
	if res.StatusCode != output.Status {
		t.Errorf("got status %d, want %d", res.StatusCode, output.Status)
	}
	assertJSON(t, body, output.Body)
	assertCookie(t, res, output.Cookie)
}

func assertJSON(t *testing.T, got, want string) {
	t.Helper()
	if want == "" {
		if got != "" {
			t.Errorf("got body %s, want none", got)
		}
		return
	}
	var gotValue, wantValue map[string]any
	if err := json.Unmarshal([]byte(got), &gotValue); err != nil {
		t.Fatalf("decode %q: %v", got, err)
	}
	if err := json.Unmarshal([]byte(want), &wantValue); err != nil {
		t.Fatalf("decode %q: %v", want, err)
	}
	mask(gotValue)
	if !reflect.DeepEqual(gotValue, wantValue) {
		t.Errorf("got %s, want %s", got, want)
	}
}

// Generated values differ on every run, so only their format is compared.
func mask(value any) any {
	switch v := value.(type) {
	case map[string]any:
		for key, child := range v {
			v[key] = mask(child)
		}
	case []any:
		for i, child := range v {
			v[i] = mask(child)
		}
	case string:
		if ulidPattern.MatchString(v) {
			return "<ulid>"
		}
		if _, err := time.Parse(time.RFC3339Nano, v); err == nil {
			return "<time>"
		}
	}
	return value
}
