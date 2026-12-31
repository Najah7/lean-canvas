.PHONY: dev fmt fmt/check lint gen/doc test/unit test/feature image/push

dev:
	go tool air

fmt:
	go fmt ./...

fmt/check:
	@files="$$(gofmt -l .)" && { test -z "$$files" || { echo "$$files"; exit 1; }; }

lint:
	go tool -modfile=golangci-lint.mod golangci-lint run

test/unit:
	go test ./internal/...

test/feature:
	go test ./test/...

gen/doc:
	go tool swag init -g cmd/api/main.go -o docs --useStructName

# Tagged with the time, so that every push has a new tag and Terraform sees the image change.
image/push:
	@test -n "$(GCP_IMAGE_REPOSITORY)" || { echo "set GCP_IMAGE_REPOSITORY, see .env.example"; exit 1; }
	tag="$$(date +%Y%m%d-%H%M%S)" && \
	image="$(GCP_IMAGE_REPOSITORY)/api:$$tag" && \
	gcloud auth configure-docker "$(firstword $(subst /, ,$(GCP_IMAGE_REPOSITORY)))" --quiet && \
	docker build --platform linux/amd64 -t "$$image" . && \
	docker push "$$image" && \
	echo "image_tag = \"$$tag\""
