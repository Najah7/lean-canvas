import type { Frame } from "@/features/canvas/models/canvas";

export type ExampleEntry = {
  title: string;
  frame: Frame;
  /** "me" or the name of the person who shared it. */
  owner: string;
  daysAgo: number;
  time: string;
  /** Block numbers that have text. */
  filled: readonly number[];
};

// TODO: temporary data, this data should be managed by the backend.
export const EXAMPLE_ENTRIES: readonly ExampleEntry[] = [
  { title: "となりの工具箱", frame: "walnut", owner: "me", daysAgo: 0, time: "17:20", filled: [1, 2, 3, 4, 5, 6, 7, 8] },
  { title: "朝いちパン予約便", frame: "gold", owner: "me", daysAgo: 0, time: "9:05", filled: [1, 2, 3, 4, 5, 6, 7, 8, 9] },
  { title: "空き教室の時間貸し", frame: "oak", owner: "佐藤 みなみ", daysAgo: 0, time: "8:40", filled: [1, 2, 3, 4, 6] },
  { title: "旅する古本棚", frame: "walnut", owner: "me", daysAgo: 4, time: "15:10", filled: [1, 2, 3, 4, 5, 6, 7, 8, 9] },
  { title: "雨の日の傘シェア", frame: "oak", owner: "me", daysAgo: 6, time: "11:30", filled: [1, 2, 3] },
  { title: "商店街スタンプ手帖", frame: "gold", owner: "高橋 海", daysAgo: 15, time: "10:00", filled: [1, 2, 3, 4, 5, 7, 8] },
  { title: "ご近所の菜園だより", frame: "walnut", owner: "me", daysAgo: 19, time: "20:15", filled: [1, 2, 4, 5, 6, 7] },
  { title: "", frame: "oak", owner: "me", daysAgo: 25, time: "13:00", filled: [1] },
];
