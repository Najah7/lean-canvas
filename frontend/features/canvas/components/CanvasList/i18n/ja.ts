import type { DateGroup, DateKind } from "@/features/canvas/models/canvasList";

function time(date: Date) {
  return `${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function date(value: Date, kind: DateKind) {
  if (kind === "today") return time(value);
  const monthDay = `${value.getMonth() + 1}月${value.getDate()}日`;
  return kind === "thisYear" ? monthDay : `${value.getFullYear()}年${monthDay}`;
}

export const ja = {
  metaTitle: "キャンバス一覧 | Lキャンバス",
  metaDescription: "描いたリーンキャンバスをさがして、ひらいて、整理できます。",
  heading: "最近のキャンバス",
  me: "自分",
  groups: {
    today: "今日",
    yesterday: "昨日",
    week: "過去7日間",
    month: "過去30日間",
    older: "それ以前",
  } satisfies Record<DateGroup, string>,
  rowDate: date,
  cardDate: (value: Date, kind: DateKind) => (kind === "today" ? `今日 ${time(value)}` : date(value, kind)),
  sharedCardDate: (owner: string, dateText: string) => `${owner}・${dateText}`,
  preparing: "準備中です",
  saveFailed: "この端末には保存できませんでした",
} as const;
