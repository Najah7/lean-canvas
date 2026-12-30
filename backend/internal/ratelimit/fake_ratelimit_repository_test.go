package ratelimit

import "context"

type fakeRatelimitRepository struct {
	ratelimits []Ratelimit
}

func (r *fakeRatelimitRepository) FindByEndpoint(_ context.Context, endpoint Endpoint) (Ratelimit, error) {
	for _, ratelimit := range r.ratelimits {
		if ratelimit.Endpoint == endpoint {
			return ratelimit, nil
		}
	}
	return Ratelimit{}, ErrRatelimitNotFound
}
