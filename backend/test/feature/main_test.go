package feature_test

import (
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

// os.Exit is not called, so that the cleanup runs. The test binary still exits with the result of m.Run.
func TestMain(m *testing.M) {
	cleanup := testutil.Setup()
	defer cleanup()
	m.Run()
}
