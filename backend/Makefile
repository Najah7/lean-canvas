.PHONY: dev fmt gen/doc

dev:
	go tool air

fmt:
	go fmt ./...

gen/doc:
	go tool swag init -g cmd/api/main.go -o docs
