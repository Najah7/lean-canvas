package testutil

import (
	"fmt"
	"path/filepath"
	"runtime"
)

// Located from this file, because tests run in the directory of the package under test.
func rootDir() (string, error) {
	_, file, _, ok := runtime.Caller(0)
	if !ok {
		return "", fmt.Errorf("locate the backend directory")
	}
	return filepath.Join(filepath.Dir(file), "../.."), nil
}
