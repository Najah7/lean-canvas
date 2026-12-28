package rest_test

import (
	"context"
	"fmt"
	"log"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"testing"

	"github.com/Najah7/lean-canvas/backend/internal/adapter"
	"github.com/Najah7/lean-canvas/backend/internal/rest"
	"github.com/jackc/pgx/v5/pgxpool"
)

const defaultDatabaseURL = "postgres://lean_canvas:lean_canvas@localhost:5432/lean_canvas?sslmode=disable"

var pool *pgxpool.Pool

func TestMain(m *testing.M) {
	code, err := run(m)
	if err != nil {
		log.Fatalf("set up the test database (is it running? try `make db/up`): %v", err)
	}
	os.Exit(code)
}

// A throwaway database per run, so that the tests neither depend on nor destroy development data.
func run(m *testing.M) (int, error) {
	ctx := context.Background()
	databaseURL := os.Getenv("TEST_DATABASE_URL")
	if databaseURL == "" {
		databaseURL = defaultDatabaseURL
	}
	admin, err := pgxpool.New(ctx, databaseURL)
	if err != nil {
		return 0, err
	}
	defer admin.Close()

	name := fmt.Sprintf("feature_test_%d", os.Getpid())
	if _, err := admin.Exec(ctx, "CREATE DATABASE "+name); err != nil {
		return 0, err
	}
	defer func() {
		if _, err := admin.Exec(ctx, "DROP DATABASE "+name+" WITH (FORCE)"); err != nil {
			log.Printf("drop %s: %v", name, err)
		}
	}()

	testURL, err := url.Parse(databaseURL)
	if err != nil {
		return 0, err
	}
	testURL.Path = "/" + name
	pool, err = pgxpool.New(ctx, testURL.String())
	if err != nil {
		return 0, err
	}
	defer pool.Close()

	if err := migrate(ctx); err != nil {
		return 0, err
	}
	return m.Run(), nil
}

func migrate(ctx context.Context) error {
	files, err := filepath.Glob("../../db/migrations/*.up.sql")
	if err != nil {
		return err
	}
	if len(files) == 0 {
		return fmt.Errorf("no migrations found")
	}
	for _, file := range files {
		query, err := os.ReadFile(file)
		if err != nil {
			return err
		}
		if _, err := pool.Exec(ctx, string(query)); err != nil {
			return fmt.Errorf("%s: %w", file, err)
		}
	}
	return nil
}

// Every call starts from an empty database.
func newServer(t *testing.T) *httptest.Server {
	t.Helper()
	if _, err := pool.Exec(context.Background(), "TRUNCATE users CASCADE"); err != nil {
		t.Fatal(err)
	}
	server := httptest.NewServer(rest.NewRouter(adapter.NewAuthStore(pool), adapter.ULIDGenerator{}, adapter.Argon2idHasher{}))
	t.Cleanup(server.Close)
	return server
}
