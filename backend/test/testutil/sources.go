package testutil

import (
	"io/fs"
	"os"
	"path/filepath"
	"sync"
	"testing"
)

var sourcesOnce sync.Once

// go test caches a passing result, and it does not know that the server is built from these files.
// Files that a test stats become part of the cache key.
func trackSources(t *testing.T) {
	t.Helper()
	sourcesOnce.Do(func() {
		root, err := rootDir()
		if err != nil {
			t.Fatal(err)
		}
		for _, dir := range []string{"cmd", "internal", "db", "docs", "go.mod", "go.sum"} {
			err := filepath.WalkDir(filepath.Join(root, dir), func(path string, _ fs.DirEntry, err error) error {
				if err != nil {
					return err
				}
				_, err = os.Stat(path)
				return err
			})
			if err != nil {
				t.Fatal(err)
			}
		}
	})
}
