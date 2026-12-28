/** "idle" while there is nothing that would be saved. */
export type SaveStatus = "idle" | "unsaved" | "saving" | "saved";

export type SaveControl = {
  status: SaveStatus;
  onSave: () => void;
};
