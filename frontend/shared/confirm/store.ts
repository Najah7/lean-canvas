/** Call only from browser interactions: on the server, module state is shared across requests. */
export type ConfirmOptions = {
  title: string;
  body?: string;
  yesLabel?: string;
  /** null leaves only the one button, for telling something that is not a question. */
  noLabel?: string | null;
  tone?: "danger" | "normal";
};

export type Confirmation = ConfirmOptions & { id: number };

let current: Confirmation | null = null;
let settle: ((answer: boolean) => void) | null = null;
let lastId = 0;
const listeners = new Set<() => void>();

function set(next: Confirmation | null) {
  current = next;
  listeners.forEach((listener) => listener());
}

export function answer(id: number, yes: boolean) {
  if (current?.id !== id) return;
  const resolve = settle;
  settle = null;
  set(null);
  resolve?.(yes);
}

/** Resolves to false at once while another question is open. Aborting the signal withdraws the question. */
export function confirm(options: ConfirmOptions, { signal }: { signal?: AbortSignal } = {}): Promise<boolean> {
  if (current || signal?.aborted) return Promise.resolve(false);
  const id = ++lastId;
  const answered = new Promise<boolean>((resolve) => (settle = resolve));
  signal?.addEventListener("abort", () => answer(id, false), { once: true });
  set({ ...options, id });
  return answered;
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getSnapshot = () => current;
