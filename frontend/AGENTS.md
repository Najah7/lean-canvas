# Frontend Guide

Next.js 16 (App Router) + TypeScript. This version differs from what you may know: read the relevant guide in `node_modules/next/dist/docs/` before writing code.

Read [features/AGENTS.md](features/AGENTS.md) before writing components, in `features/` or in `shared/`.

## Commands

`pnpm dev` · `pnpm typecheck` · `pnpm lint` · `pnpm test` · `pnpm build` · `pnpm gen:api`

## Repo layout

```
app/                 Routes: compose components and set metadata
features/<feature>/  Code owned by one feature
shared/              Code used by two or more features, and generic building blocks
generated/           Generated code. Do not edit by hand.
public/              Static assets
```

- A feature must not import from another feature.
- Any feature may import from `shared/`. `shared/` must not import from `features/`.
- `app/` may import from any feature and from `shared/`.
- If two features need the same code, move it to `shared/`.
- A building block that knows nothing of its feature, such as a form field or the account menu, goes in `shared/` from the start.

## API client

- `generated/orval/` holds the React Query client of the backend. After the API changes, run `make gen/doc` in `backend/`, then `pnpm gen:api`.
- `app/api/v1/[...path]/route.ts` forwards `/api/v1` to the backend at `API_ORIGIN` (default `http://localhost:8080`). It is read at run time.
- In production the backend accepts only requests with an ID token. The route adds it when `WORKER_CREDENTIALS`, the service account key (JSON), is set. Leave it unset in development.
- Call the backend only through it, from the [API layer](features/AGENTS.md#api-layer) of a component. A response with an error status is thrown, with the body in `error.info`.

## Forms

Inputs are managed with React Hook Form. See [Forms](features/AGENTS.md#forms).

## Notifications

- To tell the user something from anywhere, call `toast.error(message)` or `toast.info(message)` from `@/shared/notification/toast`. Pass text from `i18n/`.
- `<Toaster />` is mounted once in `app/layout.tsx`, as is `<QueryProvider>`.

## Confirmations

- To ask yes or no, `await confirm({ title })` from `@/shared/confirm`. It resolves to `true` only for yes. Pass text from `i18n/`. Do not use `window.confirm`.
- `<ConfirmDialog />` is mounted once in `app/layout.tsx`. What follows the answer belongs to the caller.

## Text and data

- Text owned by the frontend (labels, messages, date formats, page metadata) goes in `i18n/`. Do not hardcode it in components or models.
- Each `i18n/` directory has one file per language and an `index.ts` that exports `i18n`, made with `createI18n` from `@/shared/i18n/createI18n`.
- `shared/i18n/` is the exception: it holds only `createI18n` and the `Lang` type, not text.
- Read text only through it: `i18n("ja", "heading")`. Do not import `ja` from outside the directory.
- A file that reads another directory's text as well renames that import after its owner (`i18n as authI18n`).
- Data that the backend will own stays in `data.ts` / `data/`, written in Japanese for now. It will later be fetched from the API.

## Styles

- Component styles go in `index.module.css`.
- Decorations reused across screens (textures, frames, brush strokes) go in `app/globals.css`.
- Do not use the `border` shorthand on elements that use `border-image`: it resets the image.
