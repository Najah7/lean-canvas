package feature_test

import (
	"net/http"
	"testing"

	"github.com/Najah7/lean-canvas/backend/test/testutil"
)

func TestGetMe(t *testing.T) {
	// Arrange
	sut := testutil.NewServer(t)
	signup, _ := testutil.Send(t, sut, http.MethodPost, "/api/v1/signup", `{"email":"a@example.com","password":"password123","displayName":" Alice "}`)

	// Act
	res, body := testutil.Send(t, sut, http.MethodGet, "/api/v1/me", "", signup.Cookies()[0])

	// Assert
	testutil.AssertResponse(t, res, body, testutil.Response{
		Status: http.StatusOK,
		Body:   `{"userId":"<ulid>","email":"a@example.com","displayName":"Alice"}`,
	})
}
