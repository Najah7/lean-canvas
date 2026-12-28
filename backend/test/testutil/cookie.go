package testutil

import (
	"net/http"
	"testing"
)

type CookieState int

const (
	NoCookie CookieState = iota
	SessionIssued
	SessionCleared
)

func assertCookie(t *testing.T, res *http.Response, want CookieState) {
	t.Helper()
	cookies := res.Cookies()
	if want == NoCookie {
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
	if want == SessionIssued && (!ulidPattern.MatchString(c.Value) || c.MaxAge != 0) {
		t.Errorf("got cookie %v, want a new session", c)
	}
	if want == SessionCleared && (c.Value != "" || c.MaxAge >= 0) {
		t.Errorf("got cookie %v, want it cleared", c)
	}
}
