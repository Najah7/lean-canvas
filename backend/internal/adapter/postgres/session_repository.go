package postgres

import (
	"context"
	"errors"

	db "github.com/Najah7/lean-canvas/backend/db/sqlc"
	"github.com/Najah7/lean-canvas/backend/internal/auth"
	"github.com/jackc/pgx/v5"
)

type sessionRepository struct {
	queries *db.Queries
}

func (r *sessionRepository) FindByID(ctx context.Context, sessionID string) (auth.Session, error) {
	return row2session(r.queries.GetSession(ctx, sessionID))
}

func (r *sessionRepository) Save(ctx context.Context, session auth.Session) (auth.Session, error) {
	row, err := r.queries.CreateSession(ctx, db.CreateSessionParams{
		ID:        session.ID,
		UserID:    session.UserID,
		ExpiresAt: session.Expiry,
	})
	return row2session(db.GetSessionRow(row), err)
}

func (r *sessionRepository) Replace(ctx context.Context, sessionID string, newSession auth.Session) (auth.Session, error) {
	row, err := r.queries.UpdateSession(ctx, db.UpdateSessionParams{
		ID:        sessionID,
		ExpiresAt: newSession.Expiry,
	})
	return row2session(db.GetSessionRow(row), err)
}

func (r *sessionRepository) Delete(ctx context.Context, sessionID string) error {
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
