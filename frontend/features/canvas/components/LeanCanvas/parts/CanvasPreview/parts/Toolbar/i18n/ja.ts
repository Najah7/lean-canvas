import type { SaveStatus } from "@/features/canvas/models/save";

export const ja = {
  save: "保存",
  saveStatus: {
    idle: "",
    unsaved: "未保存",
    saving: "保存中…",
    saved: "保存済み",
  } satisfies Record<SaveStatus, string>,
  png: "PNG",
  pdf: "PDF",
  share: "共有する",
  notReady: "準備中です",
} as const;
