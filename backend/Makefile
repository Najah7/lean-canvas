.PHONY: dev fmt gen/doc test/unit test/feature image/push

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

# Tagged with the time, so that every push has a new tag and Terraform sees the image change.
image/push:
	repository="$$(terraform -chdir=../infra/gcp/api output -raw image_repository)" && \
	tag="$$(date +%Y%m%d-%H%M%S)" && \
	image="$$repository/api:$$tag" && \
	gcloud auth configure-docker "$${repository%%/*}" --quiet && \
	docker build --platform linux/amd64 -t "$$image" . && \
	docker push "$$image" && \
	echo "image_tag = \"$$tag\""
