package ratelimit

import (
	"context"
	"errors"
	"testing"
	"time"
)

func TestConsumeByIPLimitsEachAddress(t *testing.T) {
	// Arrange
	store := &fakeStore{ratelimits: fakeRatelimitRepository{ratelimits: []Ratelimit{
		{Endpoint: "POST /a", Window: time.Hour, MaxRequests: 1},
	}}}
	sut := NewConsumeByIPUseCase(store)

	// Act
	_, first := sut.Execute(context.Background(), "192.0.2.1", "POST /a")
	_, second := sut.Execute(context.Background(), "192.0.2.1", "POST /a")
	_, otherAddress := sut.Execute(context.Background(), "192.0.2.2", "POST /a")

	// Assert
	if first != nil || otherAddress != nil {
		t.Errorf("errors = %v, %v", first, otherAddress)
	}
	if !errors.Is(second, ErrExceeded) {
		t.Errorf("err = %v", second)
	}
}
