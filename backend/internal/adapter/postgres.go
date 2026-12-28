package adapter

import (
	"context"
	"errors"

	db "github.com/Najah7/lean-canvas/backend/db/sqlc"
	"github.com/Najah7/lean-canvas/backend/internal/auth"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

const (
	uniqueViolationCode = "23505"
	userEmailConstraint = "users_email_key"
)

type AuthStore struct {
	conn    conn
	queries *db.Queries
}

// An interface rather than the pool, so that AuthStore also works over a transaction in WithinTx.
type conn interface {
	db.DBTX
	Begin(ctx context.Context) (pgx.Tx, error)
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
	return &postgresUserRepository{queries: s.queries}
}

func (s *AuthStore) Sessions() auth.SessionRepository {
	return &postgresSessionRepository{queries: s.queries}
}

type postgresUserRepository struct {
	queries *db.Queries
}

func (r *postgresUserRepository) FindByEmail(ctx context.Context, email string) (auth.User, error) {
	row, err := r.queries.GetUser(ctx, email)
	if errors.Is(err, pgx.ErrNoRows) {
		return auth.User{}, auth.ErrUserNotFound
	}
	if err != nil {
		return auth.User{}, err
	}

	return auth.User{ID: row.ID, Email: auth.Email(row.Email), PasswordHash: auth.PasswordHash(row.PasswordHash)}, nil
}

func (r *postgresUserRepository) Save(ctx context.Context, user auth.User) (auth.User, error) {
	row, err := r.queries.CreateUser(ctx, db.CreateUserParams{
		ID:           user.ID,
		Email:        string(user.Email),
		PasswordHash: user.PasswordHash.String(),
	})
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == uniqueViolationCode && pgErr.ConstraintName == userEmailConstraint {
		return auth.User{}, auth.ErrEmailAlreadyExists
	}
	if err != nil {
		return auth.User{}, err
	}

	return auth.User{ID: row.ID, Email: auth.Email(row.Email), PasswordHash: auth.PasswordHash(row.PasswordHash)}, nil
}

type postgresSessionRepository struct {
	queries *db.Queries
}

func (r *postgresSessionRepository) FindByID(ctx context.Context, sessionID string) (auth.Session, error) {
	return row2session(r.queries.GetSession(ctx, sessionID))
}

func (r *postgresSessionRepository) Save(ctx context.Context, session auth.Session) (auth.Session, error) {
	row, err := r.queries.CreateSession(ctx, db.CreateSessionParams{
		ID:        session.ID,
		UserID:    session.UserID,
		ExpiresAt: session.Expiry,
	})
	return row2session(db.GetSessionRow(row), err)
}

func (r *postgresSessionRepository) Replace(ctx context.Context, sessionID string, newSession auth.Session) (auth.Session, error) {
	row, err := r.queries.UpdateSession(ctx, db.UpdateSessionParams{
		ID:        sessionID,
		ExpiresAt: newSession.Expiry,
	})
	return row2session(db.GetSessionRow(row), err)
}

func (r *postgresSessionRepository) Delete(ctx context.Context, sessionID string) error {
	row, err := r.queries.DeleteSession(ctx, sessionID)
	_, err = row2session(db.GetSessionRow(row), err)
	return err
}

func row2session(row db.GetSessionRow, err error) (auth.Session, error) {
	if errors.Is(err, pgx.ErrNoRows) {
		return auth.NewEmptySession(), auth.ErrSessionNotFound
	}
	if err != nil {
		return auth.NewEmptySession(), err
	}

	return auth.Session{ID: row.ID, Expiry: row.ExpiresAt, UserID: row.UserID}, nil
}
