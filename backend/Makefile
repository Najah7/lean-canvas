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

# The CD passes it, because its identity cannot read the state that it is an output of.
repository ?=

# Tagged with the time, so that every push has a new tag and Terraform sees the image change.
# In UTC, so that tags made locally and by the CD sort together. The commit tells what a released tag was built from.
image/push:
	repository="$(repository)" && \
	repository="$${repository:-$$(terraform -chdir=../infra/gcp/api output -raw image_repository)}" && \
	tag="$$(date -u +%Y%m%d-%H%M%S)-$$(git rev-parse --short HEAD)" && \
	image="$$repository/api:$$tag" && \
	gcloud auth configure-docker "$${repository%%/*}" --quiet && \
	docker build --platform linux/amd64 -t "$$image" . && \
	docker push "$$image" && \
	echo "image_tag = \"$$tag\""
