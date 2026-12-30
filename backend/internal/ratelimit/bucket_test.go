package ratelimit

import (
	"errors"
	"testing"
	"time"
)

func TestBucketConsume(t *testing.T) {
	type consumeInput struct {
		bucket Bucket
		now    time.Time
	}
	tests := []struct {
		name      string
		input     consumeInput
		output    Bucket
		outputErr error
	}{
		{
			name: "under the limit",
			input: consumeInput{
				bucket: Bucket{RequestCount: 9, ExpireAt: time.Date(2026, 1, 1, 12, 5, 0, 0, time.UTC)},
				now:    time.Date(2026, 1, 1, 12, 4, 59, 0, time.UTC),
			},
			output: Bucket{RequestCount: 10, ExpireAt: time.Date(2026, 1, 1, 12, 5, 0, 0, time.UTC)},
		},
		{
			name: "at the limit",
			input: consumeInput{
				bucket: Bucket{RequestCount: 10, ExpireAt: time.Date(2026, 1, 1, 12, 5, 0, 0, time.UTC)},
				now:    time.Date(2026, 1, 1, 12, 4, 59, 0, time.UTC),
			},
			output:    Bucket{RequestCount: 10, ExpireAt: time.Date(2026, 1, 1, 12, 5, 0, 0, time.UTC)},
			outputErr: ErrExceeded,
		},
		{
			name: "expired, so the next window of the clock starts",
			input: consumeInput{
				bucket: Bucket{RequestCount: 10, ExpireAt: time.Date(2026, 1, 1, 12, 5, 0, 0, time.UTC)},
				now:    time.Date(2026, 1, 1, 12, 7, 30, 0, time.UTC),
			},
			output: Bucket{RequestCount: 1, ExpireAt: time.Date(2026, 1, 1, 12, 10, 0, 0, time.UTC)},
		},
		{
			name: "expires at this moment",
			input: consumeInput{
				bucket: Bucket{RequestCount: 10, ExpireAt: time.Date(2026, 1, 1, 12, 5, 0, 0, time.UTC)},
				now:    time.Date(2026, 1, 1, 12, 5, 0, 0, time.UTC),
			},
			output: Bucket{RequestCount: 1, ExpireAt: time.Date(2026, 1, 1, 12, 10, 0, 0, time.UTC)},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := tt.input.bucket

			// Act
			got, err := sut.Consume(Ratelimit{Window: 5 * time.Minute, MaxRequests: 10}, tt.input.now)

			// Assert
			if !errors.Is(err, tt.outputErr) {
				t.Errorf("err = %v, want %v", err, tt.outputErr)
			}
			if got != tt.output {
				t.Errorf("got %+v, want %+v", got, tt.output)
			}
		})
	}
}
