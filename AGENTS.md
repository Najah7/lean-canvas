# Lean Canvas

## Repo layout

```
frontend/      Next.js app
backend/       Go API
infra/         Infrastructure
scripts/       Scripts behind the Makefile targets
compose.yaml   Local database and tools
Makefile       Database, migration and sqlc commands
```

Read this file, then the guide for the directory you are working in. It links to the guides below it.

| Guide | Scope |
|---|---|
| [frontend/AGENTS.md](frontend/AGENTS.md) | Next.js app |
| [backend/AGENTS.md](backend/AGENTS.md) | Go API |
| [infra/AGENTS.md](infra/AGENTS.md) | Terraform |

When you add an `AGENTS.md`, link it from the nearest guide above it, not from a higher one.

## Conventions

### Consistency

Do the same thing in the same way. Consistency is what keeps the codebase maintainable.

- Before writing, find how the codebase already does it and follow that.
- Bringing in a better way is welcome when there is a good reason, but it is all or nothing: be ready to apply it to the whole codebase. Do not leave two ways side by side.

### One file, one responsibility

- A file implements one concern only.
- The file name matches what is in it.
- Split by concern even if that means many files. When a file takes on a second concern, move it out.

### Comments

Comments are code. Write them in English, in every language and config file. No Japanese in comments, identifiers or test names.

Write a comment only to explain **why**: a constraint, a trade-off or a non-obvious reason the code cannot express.

- Do not describe what the code does. It duplicates the code (breaks SSoT) and drifts out of date.
- This includes summaries on packages, types and functions ("X implements Y", "X returns Z when..."), section headings and boilerplate left by generators.
- If code needs a "what" comment, improve its names or structure instead.
- Tool directives, such as swag annotations and sqlc `-- name:` lines, are not comments in this sense.
