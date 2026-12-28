package auth

import (
	"context"
	"errors"
	"testing"
)

func TestGetUser(t *testing.T) {
	user := User{ID: "user-id", Email: "a@example.com", DisplayName: "Alice"}
	tests := []struct {
		name      string
		input     string
		output    User
		outputErr error
	}{
		{name: "found", input: "user-id", output: user},
		{name: "unknown", input: "unknown", output: NewEmptyUser(), outputErr: ErrUserNotFound},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := NewGetUserUseCase(&fakeStore{users: fakeUserRepository{users: []User{user}}})

			// Act
			got, err := sut.Execute(context.Background(), tt.input)

			// Assert
			if !errors.Is(err, tt.outputErr) || got != tt.output {
				t.Errorf("got %+v, %v; want %+v, %v", got, err, tt.output, tt.outputErr)
			}
		})
	}
}
