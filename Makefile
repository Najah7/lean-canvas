COMPOSE := docker compose
# The database the migrate targets change: "local" (default) or "neon".
db ?= local
MIGRATE := scripts/migrate.sh $(db)
SQLC := $(COMPOSE) run --rm --user "$$(id -u):$$(id -g)" sqlc

.PHONY: mail/up mail/logs otel/up otel/logs otel/reset db/up db/down db/logs db/psql db/reset migrate/create migrate/up migrate/down migrate/version migrate/force sqlc/generate sqlc/compile

otel/up:
	$(COMPOSE) up -d --wait lgtm

otel/logs:
	$(COMPOSE) logs -f lgtm

otel/reset:
	$(COMPOSE) rm --stop --force lgtm
	docker volume rm --force lean-canvas_lgtm-data
	$(MAKE) otel/up

mail/up:
	$(COMPOSE) up -d --wait mailpit

mail/logs:
	$(COMPOSE) logs -f mailpit

db/up:
	$(COMPOSE) up -d --wait db

db/down:
	$(COMPOSE) down

db/logs:
	$(COMPOSE) logs -f db

db/psql: db/up
	$(COMPOSE) exec db sh -c 'psql -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"'

db/reset:
	$(COMPOSE) rm --stop --force db
	docker volume rm --force lean-canvas_db-data
	$(MAKE) db/up migrate/up db=local

migrate/create:
	@test -n "$(name)" || { echo "usage: make migrate/create name=create_users"; exit 1; }
	$(COMPOSE) run --rm --no-deps --user "$$(id -u):$$(id -g)" migrate create -ext sql -dir /migrations -seq "$(name)"

migrate/up:
	$(MIGRATE) up

migrate/down:
	$(MIGRATE) down 1

migrate/version:
	$(MIGRATE) version

migrate/force:
	@test -n "$(version)" || { echo "usage: make migrate/force version=1"; exit 1; }
	$(MIGRATE) force "$(version)"

sqlc/generate:
	$(SQLC) generate

sqlc/compile:
	$(SQLC) compile
