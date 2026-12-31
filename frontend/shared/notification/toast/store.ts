/** Call only from browser interactions: on the server, module state is shared across requests. */
export type Toast = {
  id: number;
  kind: "info" | "error";
  message: string;
};

/** Errors stay longer to give time to read and decide what to do. */
export const TOAST_MS = { info: 5000, error: 8000 };

let toasts: readonly Toast[] = [];
let lastId = 0;
const timers = new Map<number, ReturnType<typeof setTimeout>>();
const listeners = new Set<() => void>();

function set(next: readonly Toast[]) {
  toasts = next;
  listeners.forEach((listener) => listener());
}

export function dismiss(id: number) {
  clearTimeout(timers.get(id));
  timers.delete(id);
  set(toasts.filter((item) => item.id !== id));
}

function show(kind: Toast["kind"], message: string) {
  // Saving can fail on every keystroke, so do not stack duplicates.
  const current = toasts.find((item) => item.kind === kind && item.message === message);
  const id = current?.id ?? ++lastId;
  if (!current) set([...toasts, { id, kind, message }]);
  clearTimeout(timers.get(id));
  timers.set(
    id,
    setTimeout(() => dismiss(id), TOAST_MS[kind]),
  );
}

export const toast = {
  info: (message: string) => show("info", message),
  error: (message: string) => show("error", message),
};

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getSnapshot = () => toasts;
