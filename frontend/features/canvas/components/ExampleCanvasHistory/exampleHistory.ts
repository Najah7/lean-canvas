import type { CurrentCanvas, Revision } from "@/features/canvas/models/revision";
import { exampleRevisions } from "./data";

export type ExampleState = { canvas: CurrentCanvas; revisions: readonly Revision[]; now: Date };

const CANVAS_ID = "example";

function read(now: Date): ExampleState {
  const revisions = exampleRevisions.map(({ daysAgo, time, content }, index) => {
    const [hours, minutes] = time.split(":").map(Number);
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hours, minutes);
    return { id: `example-${index}`, canvasId: CANVAS_ID, createdAt: at.toISOString(), content };
  });
  const canvas = { ...exampleRevisions[0].content, id: CANVAS_ID, updatedAt: revisions[0].createdAt };
  return { canvas, revisions, now };
}

/** The history of the example, which lives only in memory and behaves as the backend does. */
export function createExampleHistory(clock: () => Date = () => new Date()) {
  // Made on the first read in the browser, because the dates depend on the device.
  let state: ExampleState | null = null;
  let saved = 0;
  const listeners = new Set<() => void>();

  const getSnapshot = () => (state ??= read(clock()));

  function set(change: Partial<ExampleState>) {
    state = { ...getSnapshot(), ...change };
    listeners.forEach((listener) => listener());
  }

  async function revert(revisionId: string) {
    const { canvas, revisions } = getSnapshot();
    const source = revisions.find(({ id }) => id === revisionId);
    if (!source) return "requestFailed" as const;
    const now = clock();
    const createdAt = now.toISOString();
    const reverted = { ...canvas, ...source.content, updatedAt: createdAt };
    const added = {
      id: `example-reverted-${++saved}`,
      canvasId: CANVAS_ID,
      createdAt,
      restoredFrom: { revisionId, createdAt: source.createdAt },
      content: source.content,
    };
    set({ canvas: reverted, revisions: [added, ...revisions], now });
    return null;
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  return { subscribe, getSnapshot, revert };
}
