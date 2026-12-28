package auth

import (
	"errors"
	"net/mail"
)

var (
	ErrInvalidEmailSyntax       = errors.New("invalid email syntax")
	ErrEmailContainsDisplayName = errors.New("email must not contain a display name")
)

type User struct {
	ID           string // issued by the application, not by the client, so it is not validated
	Email        Email
	PasswordHash PasswordHash
}

func NewEmptyUser() User {
	return User{}
}

func NewUser(id string, email string, password string, hasher PasswordHasher) (User, error) {
	userEmail, err := NewEmail(email)
	if err != nil {
		return NewEmptyUser(), err
	}
	userPassword, err := NewPasswordHash(password, hasher)
	if err != nil {
		return NewEmptyUser(), err
	}
	return User{
		ID:           id,
		Email:        userEmail,
		PasswordHash: userPassword,
	}, nil
}

func (u User) IsZero() bool {
	return u.ID == "" && u.Email == "" && u.PasswordHash == ""
}

type Email string

func NewEmail(email string) (Email, error) {
	addr, err := mail.ParseAddress(email)
	if err != nil {
		return "", ErrInvalidEmailSyntax
	}

	if addr.Address != email {
		return "", ErrEmailContainsDisplayName
	}

	return Email(email), nil
}
