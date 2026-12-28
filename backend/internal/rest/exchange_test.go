package rest_test

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"reflect"
	"regexp"
	"strings"
	"testing"
	"time"
)

type response struct {
	status int
	// Empty when the response has no body.
	body   string
	cookie cookieState
}

type cookieState int

const (
	noCookie cookieState = iota
	sessionIssued
	sessionCleared
)

var ulidPattern = regexp.MustCompile(`^[0-9A-HJKMNP-TV-Z]{26}$`)

func send(t *testing.T, server *httptest.Server, method, path, body string, cookies ...*http.Cookie) (*http.Response, string) {
	t.Helper()
	req, err := http.NewRequest(method, server.URL+path, strings.NewReader(body))
	if err != nil {
		t.Fatal(err)
	}
	for _, cookie := range cookies {
		req.AddCookie(cookie)
	}
	res, err := server.Client().Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	got, err := io.ReadAll(res.Body)
	if err != nil {
		t.Fatal(err)
	}
	return res, string(got)
}

func assertResponse(t *testing.T, res *http.Response, body string, output response) {
	t.Helper()
	if res.StatusCode != output.status {
		t.Errorf("got status %d, want %d", res.StatusCode, output.status)
	}
	assertJSON(t, body, output.body)
	assertCookie(t, res, output.cookie)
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
func mask(object map[string]any) {
	for key, value := range object {
		text, ok := value.(string)
		if !ok {
			continue
		}
		if ulidPattern.MatchString(text) {
			object[key] = "<ulid>"
		} else if _, err := time.Parse(time.RFC3339Nano, text); err == nil {
			object[key] = "<time>"
		}
	}
}

func assertCookie(t *testing.T, res *http.Response, want cookieState) {
	t.Helper()
	cookies := res.Cookies()
	if want == noCookie {
		if len(cookies) != 0 {
			t.Errorf("got cookies %v, want none", cookies)
		}
		return
	}
	if len(cookies) != 1 {
		t.Fatalf("got cookies %v, want one", cookies)
	}
	c := cookies[0]
	if c.Name != "session_id" || c.Path != "/" || !c.HttpOnly || !c.Secure || c.SameSite != http.SameSiteLaxMode {
		t.Errorf("got cookie %v", c)
	}
	if want == sessionIssued && (!ulidPattern.MatchString(c.Value) || c.MaxAge != 0) {
		t.Errorf("got cookie %v, want a new session", c)
	}
	if want == sessionCleared && (c.Value != "" || c.MaxAge >= 0) {
		t.Errorf("got cookie %v, want it cleared", c)
	}
}
