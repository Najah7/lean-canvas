package ratelimit

import "time"

type Ratelimit struct {
	Endpoint    string
	Window      time.Duration
	MaxRequests int
}
