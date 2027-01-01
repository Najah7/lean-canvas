# backend/internal

See [backend/AGENTS.md](../AGENTS.md) for the layout, dependency rules and limit.

## Layers

A context is one package, but its code still follows layers. Each file belongs to one layer: decide which one before writing, and do not mix them.

The compiler cannot enforce layers within a package, so check them in review.

### domain & readmodel

Entities and value objects (`user.go`, `session.go`, `password.go`).

- Constructors validate client input, so that a value cannot be inconsistent. Validation errors stay next to the type they validate.
- No I/O (network, database, filesystem). The standard library is fine when it does not perform I/O.
- An interface for a dependency of the domain itself, such as `PasswordHasher`, is declared next to the type that uses it, and the dependency is passed to the constructor.
- Depends on no other layer.
- **Read models are optional.** Return the domain type by default. Add a read model only when the shape a reader needs differs, such as a list summary or values joined from several entities. Name it for what it shows (`CanvasSummary`) and keep it to primitive types as a rule.

### usecase

Application logic (`request_signup.go`, `login.go`).

- One use case per file: `XxxUseCase` with `NewXxxUseCase`, exposing only `Execute`.
- Takes input, builds domain values, and returns domain types or read models.
- Reaches I/O and third-party code only through interfaces, received in `NewXxxUseCase`.

### repository

Persistence (`repository.go` in the context, `adapter/postgres/`).

- `repository.go` declares the interfaces use cases depend on: `Store`, the repositories and other dependencies such as `IDGenerator`.
- `Store` groups the repositories of the context, one method per repository (`Users()`, `Sessions()`). Use cases receive `Store`, not individual repositories, so a new repository does not change any constructor.
- `adapter/postgres/` implements `Store` and the repositories. Name each implementation after its context: `AuthStore` implements `auth.Store`. The repository types are unexported and reached only through `Store`. Put each store in `<context>_store.go` and each repository in `<entity>_repository.go`. It is a thin wrapper around sqlc that converts between sqlc models and domain types or read models. Keep business logic out.
- Only `adapter/postgres/` imports `db` and `pgx`.
- Return the errors in `errors.go` instead of driver errors.

Every method, and every use case's `Execute`, takes `ctx context.Context` first.

| Method | Policy |
|---|---|
| `FindByXXX(...)` | Reads. `XXX` depends on the use case; add as many as needed. |
| `Save(XXX)` | Persists a new value. Pass a value built by its constructor. |
| `Replace(xxxID, newXXX XXX)` | Updates by ID. The use case decides what changes; the repository only replaces the stored values and ignores any field that is not updatable. |
| `Delete(xxxID)` | Deletes by ID. |
| `Lock(xxxID)` | Holds the row until the transaction ends. Call it before reading values that the write depends on. |

### Transactions

When writes must succeed or fail together, the use case wraps them in `store.WithinTx`.

- The use case decides the boundary. Repositories never begin or commit a transaction.
- Inside the callback, use only the `Store` it receives. The outer one is not part of the transaction.
- Keep slow work, such as password hashing or calls to other services, outside the callback.
- A transaction does not span contexts.

## HTTP

Handlers live in `rest/`, not in the context.

- Add a route in `newRouter` in `cmd/api/main.go`, with a feature test of the endpoint in `test/feature/`.
- A handler decodes input, calls the use case and maps its errors to status codes. Keep business logic out.
- Context packages do not import `net/http`.
- `response.go` holds nothing specific to a context.

## Logs

Log with `log/slog`, which `main` sets up from `adapter/otel/`. Pass the context (`slog.InfoContext`), so that the record carries the trace ID.

- Give every record an `event.name`, and name the other attributes after the [semantic conventions](https://opentelemetry.io/docs/specs/semconv/) where one exists.
- `ERROR` is for failures of the server, with the cause in `exception.message`. Everything else, client errors included, is `INFO`.
- Never log bodies, cookies, query strings, emails or passwords.
- Requests and responses are logged by `middleware.RequestLogger`, and signup, login, logout and authorization rejections with `middleware.LogAuthSuccess` and `middleware.LogAuthFailure`. Session checks on each request are not logged.

## Rate limits

An endpoint that adds rows is limited by `middleware.RateLimiter`, for each user. One that is called without a user is left to the WAF in [infra/cloudflare/web](../../infra/cloudflare/web), which limits by client IP address. Give `Limit` to `With` on its route in `newRouter`, and add the method and path of the route to `ratelimits` in a migration, leaving `/api/v1` off the path. A limited endpoint without a row answers with an error.

## IDs

IDs are ULIDs stored as `text`. The application issues them, not the database. `main` creates the generator and injects it into the use cases that need one; constructors receive the ID as an argument.
