package testutil

import (
	"bytes"
	"net"
	"net/http"
	"os"
	"os/exec"
	"testing"
	"time"
)

const startTimeout = 10 * time.Second

type Server struct {
	URL string
}

// Every call starts from an empty database and a new process, which has nothing cached from the previous test.
func NewServer(t *testing.T) *Server {
	t.Helper()
	trackSources(t)
	resetDatabase(t)

	port := freePort(t)
	var output bytes.Buffer
	cmd := exec.Command(binaryPath)
	// Emptied, so that a server under test neither exports, verifies signups nor sends mails when the shell has these set.
	cmd.Env = append(os.Environ(), "DATABASE_URL="+serverDatabaseURL, "PORT="+port, "OTEL_EXPORTER_OTLP_ENDPOINT=", "TURNSTILE_SECRET_KEY=", "SMTP_HOST=")
	cmd.Stdout, cmd.Stderr = &output, &output
	if err := cmd.Start(); err != nil {
		t.Fatal(err)
	}
	exited := make(chan struct{})
	go func() {
		defer close(exited)
		_ = cmd.Wait()
	}()
	t.Cleanup(func() {
		_ = cmd.Process.Kill()
		<-exited
		if t.Failed() {
			t.Logf("server output:\n%s", output.String())
		}
	})

	server := &Server{URL: "http://127.0.0.1:" + port}
	waitUntilReady(t, server, exited)
	return server
}

func freePort(t *testing.T) string {
	t.Helper()
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = listener.Close() }()
	_, port, err := net.SplitHostPort(listener.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	return port
}

func waitUntilReady(t *testing.T, server *Server, exited <-chan struct{}) {
	t.Helper()
	deadline := time.After(startTimeout)
	for {
		res, err := http.Get(server.URL + "/api/v1/monitor/health/www")
		if err == nil {
			_ = res.Body.Close()
			return
		}
		select {
		case <-exited:
			t.Fatal("the server exited before it was ready")
		case <-deadline:
			t.Fatalf("the server was not ready in %s: %v", startTimeout, err)
		case <-time.After(10 * time.Millisecond):
		}
	}
}
