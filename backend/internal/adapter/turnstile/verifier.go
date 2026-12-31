package turnstile

import (
	"context"
	"encoding/json"
	"fmt"
	"log/slog"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/Najah7/lean-canvas/backend/internal/auth"
)

const (
	siteverifyURL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"
	timeout       = 5 * time.Second
)

type Verifier struct {
	secret   string
	endpoint string
	client   *http.Client
}

// Without a secret every token passes, so that development and the tests need no Cloudflare.
func NewVerifier(secret string) Verifier {
	return Verifier{secret: secret, endpoint: siteverifyURL, client: &http.Client{Timeout: timeout}}
}

func (v Verifier) Verify(ctx context.Context, token string) error {
	if v.secret == "" {
		return nil
	}
	if token == "" {
		return auth.ErrNotHuman
	}

	form := url.Values{"secret": {v.secret}, "response": {token}}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, v.endpoint, strings.NewReader(form.Encode()))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")

	res, err := v.send(req)
	if err != nil {
		return fmt.Errorf("verify turnstile token: %w", err)
	}
	defer func() { _ = res.Body.Close() }()
	if res.StatusCode != http.StatusOK {
		return fmt.Errorf("verify turnstile token: status %d", res.StatusCode)
	}

	var result struct {
		Success bool `json:"success"`
	}
	if err := json.NewDecoder(res.Body).Decode(&result); err != nil {
		return fmt.Errorf("verify turnstile token: %w", err)
	}
	if !result.Success {
		return auth.ErrNotHuman
	}
	return nil
}

// The body is left out of the logs, because it holds the secret and the token.
func (v Verifier) send(req *http.Request) (*http.Response, error) {
	attrs := []slog.Attr{
		slog.String("http.request.method", req.Method),
		slog.String("url.full", v.endpoint),
	}
	slog.LogAttrs(req.Context(), slog.LevelInfo, "request sent", append(attrs, slog.String("event.name", "http.client.request"))...)

	start := time.Now()
	res, err := v.client.Do(req)

	attrs = append(attrs,
		slog.String("event.name", "http.client.response"),
		slog.Float64("http.client.request.duration", time.Since(start).Seconds()),
	)
	// There is no status when no response came back, and the caller reports why.
	if err == nil {
		attrs = append(attrs, slog.Int("http.response.status_code", res.StatusCode))
	}
	slog.LogAttrs(req.Context(), slog.LevelInfo, "response received", attrs...)
	return res, err
}
