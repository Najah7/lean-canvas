package ratelimit

import "errors"

var (
	ErrExceeded          = errors.New("too many requests")
	ErrRatelimitNotFound = errors.New("rate limit not found")
	ErrBucketNotFound    = errors.New("rate limit bucket not found")
)
