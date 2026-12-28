package postgres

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

type userRepository struct {
	queries *db.Queries
}

func (r *userRepository) FindByEmail(ctx context.Context, email string) (auth.User, error) {
	row, err := r.queries.GetUser(ctx, email)
	if errors.Is(err, pgx.ErrNoRows) {
		return auth.User{}, auth.ErrUserNotFound
	}
	if err != nil {
		return auth.User{}, err
	}

	return row2user(row), nil
}

func (r *userRepository) FindByID(ctx context.Context, userID string) (auth.User, error) {
	row, err := r.queries.GetUserByID(ctx, userID)
	if errors.Is(err, pgx.ErrNoRows) {
		return auth.User{}, auth.ErrUserNotFound
	}
	if err != nil {
		return auth.User{}, err
	}

	return row2user(db.GetUserRow(row)), nil
}

func (r *userRepository) Save(ctx context.Context, user auth.User) (auth.User, error) {
	row, err := r.queries.CreateUser(ctx, db.CreateUserParams{
		ID:           user.ID,
		Email:        string(user.Email),
		PasswordHash: user.PasswordHash.String(),
		DisplayName:  string(user.DisplayName),
	})
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == uniqueViolationCode && pgErr.ConstraintName == userEmailConstraint {
		return auth.User{}, auth.ErrEmailAlreadyExists
	}
	if err != nil {
		return auth.User{}, err
	}

	return row2user(db.GetUserRow(row)), nil
}

func row2user(row db.GetUserRow) auth.User {
	return auth.User{
		ID:           row.ID,
		Email:        auth.Email(row.Email),
		PasswordHash: auth.PasswordHash(row.PasswordHash),
		DisplayName:  auth.DisplayName(row.DisplayName),
	}
}
