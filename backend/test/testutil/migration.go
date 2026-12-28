package testutil

import (
	"context"
	"fmt"
	"os"
	"path/filepath"
	"slices"
)

func migrateUp(ctx context.Context) error {
	files, err := migrationFiles("*.up.sql")
	if err != nil {
		return err
	}
	return execFiles(ctx, files)
}

func migrateDown(ctx context.Context) error {
	files, err := migrationFiles("*.down.sql")
	if err != nil {
		return err
	}
	slices.Reverse(files)
	return execFiles(ctx, files)
}

// The files are returned in the order of their versions, because Glob sorts them by name.
func migrationFiles(pattern string) ([]string, error) {
	root, err := rootDir()
	if err != nil {
		return nil, err
	}
	files, err := filepath.Glob(filepath.Join(root, "db", "migrations", pattern))
	if err != nil {
		return nil, err
	}
	if len(files) == 0 {
		return nil, fmt.Errorf("no migrations found")
	}
	return files, nil
}

func execFiles(ctx context.Context, files []string) error {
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
