package postgres

import (
	"context"

	db "github.com/Najah7/lean-canvas/backend/db/sqlc"
	"github.com/Najah7/lean-canvas/backend/internal/auth"
	"github.com/jackc/pgx/v5"
)

type AuthStore struct {
	conn    conn
	queries *db.Queries
}

func NewAuthStore(conn conn) *AuthStore {
	return &AuthStore{conn: conn, queries: db.New(conn)}
}

func (s *AuthStore) WithinTx(ctx context.Context, fn func(auth.Store) error) error {
	return pgx.BeginFunc(ctx, s.conn, func(tx pgx.Tx) error {
		return fn(NewAuthStore(tx))
	})
}

func (s *AuthStore) Users() auth.UserRepository {
	return &userRepository{queries: s.queries}
}

func (s *AuthStore) Sessions() auth.SessionRepository {
	return &sessionRepository{queries: s.queries}
}

func (s *AuthStore) PendingSignups() auth.PendingSignupRepository {
	return &pendingSignupRepository{queries: s.queries}
}
