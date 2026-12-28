package auth

import (
	"context"
	"slices"
)

type fakeUserRepository struct {
	users   []User
	findErr error
}

func (r *fakeUserRepository) FindByEmail(_ context.Context, email string) (User, error) {
	if r.findErr != nil {
		return NewEmptyUser(), r.findErr
	}
	i := slices.IndexFunc(r.users, func(u User) bool { return u.Email == Email(email) })
	if i < 0 {
		return NewEmptyUser(), ErrUserNotFound
	}
	return r.users[i], nil
}

func (r *fakeUserRepository) FindByID(_ context.Context, userID string) (User, error) {
	i := slices.IndexFunc(r.users, func(u User) bool { return u.ID == userID })
	if i < 0 {
		return NewEmptyUser(), ErrUserNotFound
	}
	return r.users[i], nil
}

func (r *fakeUserRepository) Save(ctx context.Context, user User) (User, error) {
	if _, err := r.FindByEmail(ctx, string(user.Email)); err == nil {
		return NewEmptyUser(), ErrEmailAlreadyExists
	}
	r.users = append(r.users, user)
	return user, nil
}
