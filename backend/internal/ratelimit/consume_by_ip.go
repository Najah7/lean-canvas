package ratelimit

import (
	"context"
	"time"
)

type ConsumeByIPUseCase struct {
	store Store
}

func NewConsumeByIPUseCase(store Store) *ConsumeByIPUseCase {
	return &ConsumeByIPUseCase{store: store}
}

// With ErrExceeded, retryAfter is the time left until requests are accepted again.
func (uc *ConsumeByIPUseCase) Execute(ctx context.Context, ipAddress string, endpoint Endpoint) (retryAfter time.Duration, err error) {
	err = uc.store.WithinTx(ctx, func(tx Store) error {
		retryAfter, err = consume(ctx, tx.Ratelimits(), tx.IPBuckets(), ipAddress, endpoint)
		return err
	})
	return retryAfter, err
}
