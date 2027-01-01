package auth

import (
	"context"
	"slices"
)

type fakeStore struct {
	users          fakeUserRepository
	sessions       fakeSessionRepository
	pendingSignups fakePendingSignupRepository
}

func (s *fakeStore) Users() UserRepository { return &s.users }

func (s *fakeStore) Sessions() SessionRepository { return &s.sessions }

func (s *fakeStore) PendingSignups() PendingSignupRepository { return &s.pendingSignups }

func (s *fakeStore) WithinTx(_ context.Context, fn func(Store) error) error {
	users, sessions := slices.Clone(s.users.users), slices.Clone(s.sessions.sessions)
	signups := slices.Clone(s.pendingSignups.signups)
	err := fn(s)
	if err != nil {
		s.users.users, s.sessions.sessions, s.pendingSignups.signups = users, sessions, signups
	}
	return err
}
