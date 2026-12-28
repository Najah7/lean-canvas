.PHONY: dev fmt gen/doc test/unit test/feature

DATABASE_URL ?= postgres://lean_canvas:lean_canvas@localhost:5432/lean_canvas?sslmode=disable
export DATABASE_URL

dev:
	go tool air

fmt:
	go fmt ./...

test/unit:
	go test ./internal/...

test/feature:
	go test ./test/...

gen/doc:
	go tool swag init -g cmd/api/main.go -o docs --useStructName
