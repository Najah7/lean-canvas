import type { ListView } from "@/features/canvas/models/canvasList";

export const VIEW_KEY = "lean-canvas:list-view";

export type ViewStorage = {
  load(): ListView;
  save(view: ListView): void;
};

export const localViewStorage: ViewStorage = {
  load() {
    try {
      return window.localStorage.getItem(VIEW_KEY) === "row" ? "row" : "picture";
    } catch {
      return "picture";
    }
  },
  save(view) {
    try {
      window.localStorage.setItem(VIEW_KEY, view);
    } catch {
      // Only a display preference: the screen keeps working without remembering it.
    }
  },
};
