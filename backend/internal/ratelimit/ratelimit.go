package ratelimit

import "time"

type Ratelimit struct {
	Endpoint    Endpoint
	Window      time.Duration
	MaxRequests int
}
