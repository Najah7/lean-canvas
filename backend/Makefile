.PHONY: dev fmt gen/doc

DATABASE_URL ?= postgres://lean_canvas:lean_canvas@localhost:5432/lean_canvas?sslmode=disable
export DATABASE_URL

dev:
	go tool air

fmt:
	go fmt ./...

gen/doc:
	go tool swag init -g cmd/api/main.go -o docs --useStructName
