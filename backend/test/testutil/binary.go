package testutil

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
)

var binaryPath string

func buildServer() (remove func(), err error) {
	root, err := rootDir()
	if err != nil {
		return nil, err
	}
	dir, err := os.MkdirTemp("", "feature-test-")
	if err != nil {
		return nil, err
	}
	remove = func() { _ = os.RemoveAll(dir) }

	binaryPath = filepath.Join(dir, "api")
	build := exec.Command("go", "build", "-o", binaryPath, "./cmd/api")
	build.Dir = root
	if output, err := build.CombinedOutput(); err != nil {
		remove()
		return nil, fmt.Errorf("build the server: %w\n%s", err, output)
	}
	return remove, nil
}
