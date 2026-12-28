package conf

import (
	"errors"
	"os"
)

type DatabaseConfig struct {
	URL string
}

func loadDatabase() (DatabaseConfig, error) {
	url := os.Getenv("DATABASE_URL")
	if url == "" {
		return DatabaseConfig{}, errors.New("DATABASE_URL is required")
	}
	return DatabaseConfig{URL: url}, nil
}
