package ratelimit

import "context"

type fakeStore struct {
	ratelimits fakeRatelimitRepository
	buckets    fakeBucketRepository
	ipBuckets  fakeBucketRepository
}

func (s *fakeStore) Ratelimits() RatelimitRepository { return &s.ratelimits }

func (s *fakeStore) UserBuckets() BucketRepository { return &s.buckets }

func (s *fakeStore) IPBuckets() BucketRepository { return &s.ipBuckets }

func (s *fakeStore) WithinTx(_ context.Context, fn func(Store) error) error { return fn(s) }
