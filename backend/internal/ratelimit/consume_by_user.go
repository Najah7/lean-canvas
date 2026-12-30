package ratelimit

import (
	"context"
	"time"
)

type ConsumeByUserUseCase struct {
	store Store
}

func NewConsumeByUserUseCase(store Store) *ConsumeByUserUseCase {
	return &ConsumeByUserUseCase{store: store}
}

// With ErrExceeded, retryAfter is the time left until requests are accepted again.
func (uc *ConsumeByUserUseCase) Execute(ctx context.Context, userID string, endpoint Endpoint) (retryAfter time.Duration, err error) {
	err = uc.store.WithinTx(ctx, func(tx Store) error {
		retryAfter, err = consume(ctx, tx.Ratelimits(), tx.UserBuckets(), userID, endpoint)
		return err
	})
	return retryAfter, err
}
