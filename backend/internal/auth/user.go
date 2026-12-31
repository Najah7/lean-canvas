package auth

import (
	"errors"
	"fmt"
	"net/mail"
	"strings"
	"unicode/utf8"
)

// The columns of users check the same lengths.
const (
	MaxEmailLength       = 254
	MaxDisplayNameLength = 50
)

var (
	ErrInvalidEmailSyntax       = errors.New("invalid email syntax")
	ErrEmailContainsDisplayName = errors.New("email must not contain a display name")
	ErrEmptyDisplayName         = errors.New("display name must not be empty")
	ErrEmailTooLong             = fmt.Errorf("email must be at most %d characters long", MaxEmailLength)
	ErrDisplayNameTooLong       = fmt.Errorf("display name must be at most %d characters long", MaxDisplayNameLength)
)

type User struct {
	ID           string // issued by the application, not by the client, so it is not validated
	Email        Email
	PasswordHash PasswordHash
	DisplayName  DisplayName
}

func NewEmptyUser() User {
	return User{}
}

func NewUser(id string, email string, password string, displayName string, hasher PasswordHasher) (User, error) {
	userEmail, err := NewEmail(email)
	if err != nil {
		return NewEmptyUser(), err
	}
	name, err := NewDisplayName(displayName)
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
		DisplayName:  name,
	}, nil
}

func (u User) IsZero() bool {
	return u.ID == "" && u.Email == "" && u.PasswordHash == "" && u.DisplayName == ""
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

	if utf8.RuneCountInString(email) > MaxEmailLength {
		return "", ErrEmailTooLong
	}

	return Email(email), nil
}

type DisplayName string

func NewDisplayName(name string) (DisplayName, error) {
	trimmed := strings.TrimSpace(name)
	if trimmed == "" {
		return "", ErrEmptyDisplayName
	}
	if utf8.RuneCountInString(trimmed) > MaxDisplayNameLength {
		return "", ErrDisplayNameTooLong
	}
	return DisplayName(trimmed), nil
}
