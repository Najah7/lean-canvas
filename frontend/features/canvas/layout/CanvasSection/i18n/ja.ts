import type { DateGroup } from "@/features/canvas/models/canvasList";

export const ja = {
  groups: {
    today: "今日",
    yesterday: "昨日",
    week: "過去7日間",
    month: "過去30日間",
    older: "それ以前",
  } satisfies Record<DateGroup, string>,
} as const;
