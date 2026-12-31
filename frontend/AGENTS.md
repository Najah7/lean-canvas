# Frontend Guide

Next.js 16 (App Router) + TypeScript. This version differs from what you may know: read the relevant guide in `node_modules/next/dist/docs/` before writing code.

Read [features/AGENTS.md](features/AGENTS.md) before writing components, in `features/` or in `shared/`.

## Commands

`pnpm dev` · `pnpm typecheck` · `pnpm lint` · `pnpm format` · `pnpm format:check` · `pnpm test` · `pnpm build` · `pnpm gen:api`

## Repo layout

```
app/                 Routes: compose components and set metadata
features/<feature>/  Code owned by one feature
shared/              Code used by two or more features, and generic building blocks
i18n/                All text owned by the frontend
generated/           Generated code. Do not edit by hand.
public/              Static assets
```

- A feature must not import from another feature.
- Any feature may import from `shared/`. `shared/` must not import from `features/`.
- `app/` may import from any feature and from `shared/`.
- If two features need the same code, move it to `shared/`.
- A building block that knows nothing of its feature, such as a form field or the account menu, goes in `shared/` from the start.

## Naming

A function that turns its input into another form is named `<source>2<target>`: `response2revision`, `error2failure`, `date2period`.

- Name the main input as the source. Other arguments, such as `now`, do not appear in the name.
- It does not apply to predicates, comparisons, counts, factories (`createXxx`, `emptyContent`), hooks, event handlers or the keys of `i18n/`.

## API client

- `generated/orval/` holds the React Query client of the backend. After the API changes, run `make gen/doc` in `backend/`, then `pnpm gen:api`.
- `app/api/v1/[...path]/route.ts` forwards `/api/v1` to the backend at `API_ORIGIN` (default `http://localhost:8080`). It is read at run time.
- `app/docs/[...path]/route.ts` forwards the Swagger UI of the backend the same way. It is public, and shares the origin of the app, so check that it cannot be made to load another spec when upgrading it.
- In production the backend accepts only requests with an ID token. The route adds it when `WORKER_CREDENTIALS`, the service account key (JSON), is set. Leave it unset in development.
- Call the backend only through it, from the [API layer](features/AGENTS.md#api-layer) of a component. A response with an error status is thrown, with the body in `error.info`.

## Forms

Inputs are managed with React Hook Form. See [Forms](features/AGENTS.md#forms).

## Notifications

- To tell the user something from anywhere, call `toast.error(message)` or `toast.info(message)` from `@/shared/notification/toast`. Pass text from `@/i18n`.
- `<Toaster />` is mounted once in `app/layout.tsx`, as is `<QueryProvider>`.

## Confirmations

- To ask yes or no, `await confirm({ title })` from `@/shared/confirm`. It resolves to `true` only for yes. Pass text from `@/i18n`. Do not use `window.confirm`.
- `<ConfirmDialog />` is mounted once in `app/layout.tsx`. What follows the answer belongs to the caller.

## Text and data

- Text owned by the frontend (labels, messages, date formats, page metadata) goes in `i18n/` at the root of the frontend, and nowhere else. Do not hardcode it in components or models.
- `i18n/<lang>/` has one file per top-level key: `common.ts` (used across features), `auth.ts`, `canvas.ts` and `home.ts`. Its `index.ts` only gathers them.
- Read text with its dotted key and the language: `i18n("auth.signup.emailTakenError", "ja")`, from `@/i18n`. The keys are type checked. Do not import `ja` from outside `i18n/`.
- Keys follow the screens, such as `canvas.list.undo`, not the component tree, so that moving a component does not rename them.
- Define each piece of text once. When the same wording with the same meaning is needed in a second place, move its key up, such as to `common`.
- `i18n/` imports nothing but types from `features/` and `shared/`.
- Page titles get the product name from the template in `app/layout.tsx`.
- Data that the backend will own stays in `data.ts` / `data/`, written in Japanese for now. It will later be fetched from the API.

## Styles

- Component styles go in `index.module.css`.
- Decorations reused across screens (textures, frames, brush strokes) go in `app/globals.css`.
- Do not use the `border` shorthand on elements that use `border-image`: it resets the image.
