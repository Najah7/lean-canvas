package ratelimit

import "time"

type Bucket struct {
	Subject      string
	Endpoint     Endpoint
	RequestCount int
	ExpireAt     time.Time
}

func NewBucket(subject string, ratelimit Ratelimit, now time.Time) Bucket {
	return Bucket{
		Subject:  subject,
		Endpoint: ratelimit.Endpoint,
		// Windows are fixed to the clock, such as 12:00-12:05, rather than started by the first request.
		ExpireAt: now.Truncate(ratelimit.Window).Add(ratelimit.Window),
	}
}

// Consume counts one request. A rejected request is not counted.
func (b Bucket) Consume(ratelimit Ratelimit, now time.Time) (Bucket, error) {
	if !now.Before(b.ExpireAt) {
		b = NewBucket(b.Subject, ratelimit, now)
	}
	if b.RequestCount >= ratelimit.MaxRequests {
		return b, ErrExceeded
	}
	b.RequestCount++
	return b, nil
}
