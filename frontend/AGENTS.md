# Frontend Guide

Next.js 16 (App Router) + TypeScript. This version differs from what you may know: read the relevant guide in `node_modules/next/dist/docs/` before writing code.

## Commands

`pnpm dev` · `pnpm typecheck` · `pnpm lint` · `pnpm test` · `pnpm build`

## Repo layout

```
app/                 Routes only: render a feature component and set metadata
features/<feature>/  Code owned by one feature
shared/              Code used by two or more features
public/              Static assets
```

- A feature must not import from another feature.
- Any feature may import from `shared/`. `shared/` must not import from `features/`.
- `app/` may import from any feature and from `shared/`.
- If two features need the same code, move it to `shared/`.

## Components

### Colocation

Put code as close as possible to where it is used:

| Used by | Location |
|---|---|
| One component | Inside that component's directory |
| Several components in one feature | `features/<feature>/` |
| Several features | `shared/` |

A child component used by only one parent goes in the parent's `parts/`.

```
features/<feature>/
  components/<Component>/
    index.tsx
    index.module.css
    data.ts
    store.ts
    i18n/ja.ts
    parts/<Child>/
  data/
  models/
```

`shared/` uses the same structure (`components/`, `data/`, `models/`).

### Barrel files

- Every `components/` and `parts/` directory has an `index.ts` that re-exports its components, and nothing else.
- From outside the directory, import through it, one statement per directory: `import { CanvasForm, CanvasLayout } from "./parts";`
- Code inside a `components/` tree (including its `parts/`) imports another component of the same tree by its direct path (`@/features/canvas/components/CanvasSheet`), not through `index.ts`, to avoid circular imports.

### Parts

- Only the parent component may import from its `parts/`. Siblings, other components and `app/` must not.
- A part must not import from its parent or siblings. Code they both need goes in `features/<feature>/` or `shared/`.
- If something else needs a part, do not reach into `parts/`. Widen its scope instead: move it to `features/<feature>/components/`, or to `shared/components/` when another feature needs it.

### Files

Create only the files you need.

| File | Responsibility |
|---|---|
| `index.tsx` | The component: rendering and UI events |
| `index.module.css` | Styles for this component only |
| `data.ts` | Static data |
| `store.ts` | State and state changes |
| `models.ts` | Types and pure functions on them |
| `i18n/<lang>.ts` | UI text owned by the frontend |
| `*.test.ts` | Tests, next to the file under test |

- One component, one responsibility. A distinct piece of UI (tabs, a picker, a card) goes in its own part, even if only one parent uses it.
- One file, one responsibility. When a file takes on more than one, turn it into a directory and split it (`data.ts` → `data/blocks.ts`, `data/frames.ts`).
- `i18n/` is always a directory, one file per language.
- Other files are fine if their responsibility is clear from the name (e.g. `storage.ts`: reading and writing the draft).

## Comments

Comments are code, and code is written in English. No Japanese in comments, identifiers or test names. Japanese belongs only in `i18n/` text, backend-owned data and test fixtures that need it.

Write a comment only to explain **why**: a constraint, a trade-off or a non-obvious reason the code cannot express.

- Do not describe what the code does. It duplicates the code (breaks SSoT) and drifts out of date.
- This includes summary doc comments on components, functions and types, section headings and boilerplate left by generators.
- If code needs a "what" comment, improve its names or structure instead.

## Notifications

- To tell the user something from anywhere, call `toast.error(message)` or `toast.info(message)` from `@/shared/notification/toast`. Pass text from `i18n/`.
- `<Toaster />` is mounted once in `app/layout.tsx`.

## Text and data

- Text owned by the frontend (labels, messages, date formats, page metadata) goes in `i18n/`. Do not hardcode it in components or models.
- Data that the backend will own stays in `data.ts` / `data/`, written in Japanese for now. It will later be fetched from the API.

## Styles

- Component styles go in `index.module.css`.
- Decorations reused across screens (textures, frames, brush strokes) go in `app/globals.css`.
- Do not use the `border` shorthand on elements that use `border-image`: it resets the image.
