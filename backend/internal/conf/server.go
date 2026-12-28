package conf

import "os"

const defaultPort = "8080"

type ServerConfig struct {
	Port string
}

func loadServer() ServerConfig {
	port := os.Getenv("PORT")
	if port == "" {
		port = defaultPort
	}
	return ServerConfig{Port: port}
}
