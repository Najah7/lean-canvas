package testutil

import (
	"context"
	"fmt"
	"log"
	"net/url"
	"os"
	"testing"

	"github.com/jackc/pgx/v5/pgxpool"
)

const defaultDatabaseURL = "postgres://lean_canvas:lean_canvas@localhost:5432/lean_canvas?sslmode=disable"

var (
	pool              *pgxpool.Pool
	serverDatabaseURL string
)

// Call it from TestMain of every package of feature tests, and defer the returned cleanup.
func Setup() (cleanup func()) {
	ctx := context.Background()
	removeBinary, err := buildServer()
	if err != nil {
		log.Panic(err)
	}

	databaseURL, dropDatabase, err := createDatabase(ctx)
	if err != nil {
		removeBinary()
		fail(err)
	}
	serverDatabaseURL = databaseURL

	pool, err = pgxpool.New(ctx, databaseURL)
	if err != nil {
		dropDatabase()
		removeBinary()
		fail(err)
	}
	cleanup = newCleanup(pool, dropDatabase, removeBinary)

	if err := migrateUp(ctx); err != nil {
		cleanup()
		fail(err)
	}
	return cleanup
}

func newCleanup(pool *pgxpool.Pool, dropDatabase, removeBinary func()) func() {
	return func() {
		pool.Close()
		dropDatabase()
		removeBinary()
	}
}

// It panics rather than calling log.Fatalf, so that the deferred calls of the caller still run.
func fail(err error) {
	log.Panicf("set up the test database (is it running? try `make db/up`): %v", err)
}

func Exec(t *testing.T, query string) {
	t.Helper()
	if _, err := pool.Exec(context.Background(), query); err != nil {
		t.Fatal(err)
	}
}

// Rebuilt from the migrations rather than truncated, so that master data is restored and the down migrations are exercised.
func resetDatabase(t *testing.T) {
	t.Helper()
	ctx := context.Background()
	if err := migrateDown(ctx); err != nil {
		t.Fatal(err)
	}
	if err := migrateUp(ctx); err != nil {
		t.Fatal(err)
	}
	// Connections cache statements and types that refer to the dropped objects.
	pool.Reset()
}

// A throwaway database per run, so that the tests neither depend on nor destroy development data.
func createDatabase(ctx context.Context) (databaseURL string, drop func(), err error) {
	adminURL := os.Getenv("TEST_DATABASE_URL")
	if adminURL == "" {
		adminURL = defaultDatabaseURL
	}
	testURL, err := url.Parse(adminURL)
	if err != nil {
		return "", nil, err
	}
	admin, err := pgxpool.New(ctx, adminURL)
	if err != nil {
		return "", nil, err
	}

	name := fmt.Sprintf("feature_test_%d", os.Getpid())
	if _, err := admin.Exec(ctx, "CREATE DATABASE "+name); err != nil {
		admin.Close()
		return "", nil, err
	}

	testURL.Path = "/" + name
	drop = func() {
		defer admin.Close()
		if _, err := admin.Exec(ctx, "DROP DATABASE "+name+" WITH (FORCE)"); err != nil {
			log.Printf("drop %s: %v", name, err)
		}
	}
	return testURL.String(), drop, nil
}
