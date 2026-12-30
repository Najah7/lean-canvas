package ratelimit

import (
	"context"
	"errors"
	"testing"
	"time"
)

func TestConsumeByUserLimitsEachUserAndEndpoint(t *testing.T) {
	// Arrange
	store := &fakeStore{ratelimits: fakeRatelimitRepository{ratelimits: []Ratelimit{
		{Endpoint: Endpoint{Method: "POST", Path: "/a"}, Window: time.Hour, MaxRequests: 1},
		{Endpoint: Endpoint{Method: "POST", Path: "/b"}, Window: time.Hour, MaxRequests: 1},
	}}}
	sut := NewConsumeByUserUseCase(store)

	// Act
	_, first := sut.Execute(context.Background(), "alice", Endpoint{Method: "POST", Path: "/a"})
	retryAfter, second := sut.Execute(context.Background(), "alice", Endpoint{Method: "POST", Path: "/a"})
	_, otherEndpoint := sut.Execute(context.Background(), "alice", Endpoint{Method: "POST", Path: "/b"})
	_, otherUser := sut.Execute(context.Background(), "bob", Endpoint{Method: "POST", Path: "/a"})

	// Assert
	if first != nil || otherEndpoint != nil || otherUser != nil {
		t.Errorf("errors = %v, %v, %v", first, otherEndpoint, otherUser)
	}
	if !errors.Is(second, ErrExceeded) || retryAfter <= 0 || retryAfter > time.Hour {
		t.Errorf("err = %v, retry after %s", second, retryAfter)
	}
}

func TestConsumeByUserWithoutLimit(t *testing.T) {
	// Arrange
	sut := NewConsumeByUserUseCase(&fakeStore{})

	// Act
	_, err := sut.Execute(context.Background(), "alice", Endpoint{Method: "POST", Path: "/a"})

	// Assert
	if !errors.Is(err, ErrRatelimitNotFound) {
		t.Errorf("err = %v", err)
	}
}
