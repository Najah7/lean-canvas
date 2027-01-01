package postgres

import (
	"context"
	"errors"

	db "github.com/Najah7/lean-canvas/backend/db/sqlc"
	"github.com/Najah7/lean-canvas/backend/internal/auth"
	"github.com/jackc/pgx/v5"
)

type pendingSignupRepository struct {
	queries *db.Queries
}

func (r *pendingSignupRepository) FindByEmail(ctx context.Context, email string) (auth.PendingSignup, error) {
	return row2pendingSignup(r.queries.GetPendingSignup(ctx, email))
}

func (r *pendingSignupRepository) FindByTokenHash(ctx context.Context, tokenHash string) (auth.PendingSignup, error) {
	row, err := r.queries.GetPendingSignupByTokenHash(ctx, tokenHash)
	return row2pendingSignup(db.GetPendingSignupRow(row), err)
}

func (r *pendingSignupRepository) SaveIfAbsent(ctx context.Context, signup auth.PendingSignup) error {
	return r.queries.CreatePendingSignupIfAbsent(ctx, db.CreatePendingSignupIfAbsentParams{
		Email:     string(signup.Email),
		TokenHash: signup.TokenHash,
		ExpiresAt: signup.ExpiresAt,
		SentAt:    signup.SentAt,
	})
}

func (r *pendingSignupRepository) Lock(ctx context.Context, email string) error {
	_, err := r.queries.LockPendingSignup(ctx, email)
	if errors.Is(err, pgx.ErrNoRows) {
		return auth.ErrPendingSignupNotFound
	}
	return err
}

func (r *pendingSignupRepository) Replace(ctx context.Context, email string, newSignup auth.PendingSignup) error {
	return r.queries.UpdatePendingSignup(ctx, db.UpdatePendingSignupParams{
		Email:     email,
		NewEmail:  string(newSignup.Email),
		TokenHash: newSignup.TokenHash,
		ExpiresAt: newSignup.ExpiresAt,
		SentAt:    newSignup.SentAt,
	})
}

func (r *pendingSignupRepository) Delete(ctx context.Context, email string) error {
	return r.queries.DeletePendingSignup(ctx, email)
}

func row2pendingSignup(row db.GetPendingSignupRow, err error) (auth.PendingSignup, error) {
	if errors.Is(err, pgx.ErrNoRows) {
		return auth.NewEmptyPendingSignup(), auth.ErrPendingSignupNotFound
	}
	if err != nil {
		return auth.NewEmptyPendingSignup(), err
	}

	return auth.PendingSignup{
		Email:     auth.Email(row.Email),
		TokenHash: row.TokenHash,
		ExpiresAt: row.ExpiresAt,
		SentAt:    row.SentAt,
	}, nil
}
