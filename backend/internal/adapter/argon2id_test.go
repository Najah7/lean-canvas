package adapter

import (
	"strings"
	"testing"
)

func TestArgon2idHasherHash(t *testing.T) {
	// Arrange
	sut := Argon2idHasher{}
	input := "password123"

	// Act
	first, firstErr := sut.Hash(input)
	second, secondErr := sut.Hash(input)

	// Assert
	if firstErr != nil || secondErr != nil {
		t.Fatal(firstErr, secondErr)
	}
	if !strings.HasPrefix(first, "$argon2id$v=19$m=19456,t=2,p=1$") {
		t.Errorf("unexpected format: %s", first)
	}
	if first == second {
		t.Error("the same password must get a different salt each time")
	}
	if !sut.Matches(input, first) || !sut.Matches(input, second) {
		t.Error("the right password must match")
	}
}

func TestArgon2idHasherMatches(t *testing.T) {
	type matchesInput struct{ password, hash string }
	tests := []struct {
		name   string
		input  matchesInput
		output bool
	}{
		{
			name: "right password",
			input: matchesInput{
				password: "password123",
				hash:     "$argon2id$v=19$m=19456,t=2,p=1$Aj2w97Lm4QU9HzQ1qEYDZg$daI+U56JzhBvac7/psfXbydubDvi/syl0TrdNpiQuMg",
			},
			output: true,
		},
		{
			name: "wrong password",
			input: matchesInput{
				password: "password124",
				hash:     "$argon2id$v=19$m=19456,t=2,p=1$Aj2w97Lm4QU9HzQ1qEYDZg$daI+U56JzhBvac7/psfXbydubDvi/syl0TrdNpiQuMg",
			},
			output: false,
		},
		{
			name: "empty password",
			input: matchesInput{
				password: "",
				hash:     "$argon2id$v=19$m=19456,t=2,p=1$Aj2w97Lm4QU9HzQ1qEYDZg$daI+U56JzhBvac7/psfXbydubDvi/syl0TrdNpiQuMg",
			},
			output: false,
		},
		{
			name: "empty hash",
			input: matchesInput{
				password: "password123",
				hash:     "",
			},
			output: false,
		},
		{
			name: "not an argon2id hash",
			input: matchesInput{
				password: "password123",
				hash:     "ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f",
			},
			output: false,
		},
		{
			name: "zero iterations",
			input: matchesInput{
				password: "password123",
				hash:     "$argon2id$v=19$m=19456,t=0,p=1$c2FsdA$a2V5",
			},
			output: false,
		},
		{
			name: "zero parallelism",
			input: matchesInput{
				password: "password123",
				hash:     "$argon2id$v=19$m=19456,t=2,p=0$c2FsdA$a2V5",
			},
			output: false,
		},
		{
			name: "no key",
			input: matchesInput{
				password: "password123",
				hash:     "$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$",
			},
			output: false,
		},
		{
			name: "unreadable salt",
			input: matchesInput{
				password: "password123",
				hash:     "$argon2id$v=19$m=19456,t=2,p=1$!$a2V5",
			},
			output: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Arrange
			sut := Argon2idHasher{}

			// Act
			got := sut.Matches(tt.input.password, tt.input.hash)

			// Assert
			if got != tt.output {
				t.Errorf("got %v, want %v", got, tt.output)
			}
		})
	}
}
