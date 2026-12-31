# Features

How to write components and the code around them. It applies to `features/` and to `shared/`, which uses the same structure. See [frontend/AGENTS.md](../AGENTS.md) for the layout, the import rules between features, text and styles.

## Colocation

Put code as close as possible to where it is used:

| Used by                                       | Location                          |
| --------------------------------------------- | --------------------------------- |
| One component                                 | Inside that component's directory |
| Several components in one feature             | `features/<feature>/`             |
| Several features, or a generic building block | `shared/`                         |

A child component used by only one parent goes in the parent's `parts/`.

```
features/<feature>/
  components/<Component>/
    index.tsx
    index.module.css
    data.ts
    store.ts
    api/
    hooks/
    parts/<Child>/
  layout/<Layout>/
  data/
  models/
```

`shared/` uses the same structure (`components/`, `layout/`, `data/`, `models/`). Either may add a directory named after a concern, such as `shared/form/` or `shared/notification/`.

## Layouts

A layout is a frame that several components share and that arranges the content put into it. It may frame a whole screen, with its header and decoration (`features/auth/layout/AuthLayout`), or a region within one (`features/canvas/layout/CanvasSection`).

- It goes in `layout/`, not `components/`, and has the same files as a component.
- It receives the content as `children` or other `ReactNode` props and does not look into it, though it may expect an element type, such as `<li>` in a list. It must not import from the `components/` of a feature.
- Import it by its direct path (`@/features/auth/layout/AuthLayout`).
- A frame used by only one component stays in its `parts/`.

## Logic and event handlers

- Put code that changes a value next to the value: a change of state in the `store.ts` that owns it, a conversion of backend data in the `api/` that returns it.
- Put an event handler next to the component that raises the event. Do not gather handlers in a parent or a hook to pass them down as a bundle.
- When several components need the same handler and it only performs side effects (calling a store, moving the focus, showing a message), repeating it in each is fine.
- When such a handler holds anything else, such as a check or a conversion of a value, that logic is probably not next to its value. Move it there instead of sharing the handler.

## Effects

Avoid `useEffect`. Code that reacts to an effect runs apart from what caused it, which makes the flow hard to follow.

- Put a side effect in the handler of the event that causes it, and set the handler on the element (`onClick`, `onKeyDown`).
- Compute what follows from props or state while rendering.
- Read a source outside React through `useSyncExternalStore`.
- Use an effect only when none of these can express it, and say why in a comment.

## API layer

A component that calls the backend does so through its own `api/`, one hook per operation (`api/useLogin.ts`).

- Only `api/` calls the generated client. `models/` may also import the generated types, so that the frontend does not declare again what the backend returns.
- It takes the values of the feature and reports outcomes in the terms of the feature (`"wrongCredentials"`), so that the component knows nothing of HTTP statuses or response bodies.
- Showing messages and moving between screens stay in the component.

## Forms

A form is where the user enters or edits content. Controls that only filter or sort what is shown, such as a search box, are not forms.

| Form                                                   | Use                                          |
| ------------------------------------------------------ | -------------------------------------------- |
| Sent with a submit button                              | `useZodForm` from `@/shared/form/useZodForm` |
| Written to a store while typing, or confirmed in place | `useForm` from React Hook Form               |

For a form with a submit button:

- Declare the zod schema and its value type in `models/`. Keep the default values in a constant outside the component.
- Use `TextField`, `PasswordField` and `SubmitButton` from `@/shared/components`. Pass `locked` to the button as `disabled`.
- `useZodForm` clears the input when the page is left and stays locked after a successful submit. Reject in the submit handler to allow another attempt.

For a form without one:

- When a store owns the content, give it to `useForm` as `values`, and write changes to the store in the `onChange` of `register`.

## Barrel files

- Every `components/` and `parts/` directory has an `index.ts` that re-exports its components, and nothing else.
- From outside the directory, import through it, one statement per directory: `import { CanvasForm, CanvasLayout } from "./parts";`
- Code inside a `components/` tree (including its `parts/`) imports another component of the same tree by its direct path (`@/features/canvas/components/CanvasSheet`), not through `index.ts`, to avoid circular imports.

## Parts

- Only the parent component may import from its `parts/`. Siblings, other components and `app/` must not.
- A part must not import from its parent or siblings. Code they both need goes in `features/<feature>/` or `shared/`.
- If something else needs a part, do not reach into `parts/`. Widen its scope instead: move it to `features/<feature>/components/`, or to `shared/components/` when another feature needs it.

## Files

Create only the files you need.

| File                    | Responsibility                                                  |
| ----------------------- | --------------------------------------------------------------- |
| `index.tsx`             | The component: rendering and UI events                          |
| `index.module.css`      | Styles for this component only                                  |
| `data.ts`               | Static data                                                     |
| `store.ts`              | State and state changes                                         |
| `api/use<Operation>.ts` | API layer: one backend operation                                |
| `hooks/use<Name>.ts`    | Hooks of the component, one per concern. API hooks go in `api/` |
| `models.ts`             | Types and pure functions on them                                |
| `*.test.ts`             | Tests, next to the file under test                              |

- One component, one responsibility. A distinct piece of UI (tabs, a picker, a card) goes in its own part, even if only one parent uses it.
- To split a file by concern ([one file, one responsibility](../../AGENTS.md#one-file-one-responsibility)), turn it into a directory (`data.ts` → `data/blocks.ts`, `data/frames.ts`).
- UI text does not live next to the component but in [`i18n/`](../AGENTS.md#text-and-data).
- Other files are fine if their responsibility is clear from the name (e.g. `storage.ts`: reading and writing the draft).
