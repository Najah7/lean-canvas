package feature_test

import (
	"net/http"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestGetMe(t *testing.T) {
	// Arrange
	sut := testutil.NewServer(t)
	testutil.SeedRegisteredUserTestData(t)
	login, _ := testutil.Send(t, sut, http.MethodPost, "/api/v1/login", `{"email":"registered@example.com","password":"password123"}`)

	// Act
	res, body := testutil.Send(t, sut, http.MethodGet, "/api/v1/me", "", login.Cookies()[0])

	// Assert
	testutil.AssertResponse(t, res, body, testutil.Response{
		Status: http.StatusOK,
		Body:   `{"userId":"<ulid>","email":"registered@example.com","displayName":"Alice"}`,
	})
}
