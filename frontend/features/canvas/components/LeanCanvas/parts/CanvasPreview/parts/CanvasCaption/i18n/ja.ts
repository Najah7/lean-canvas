export const ja = {
  kind: "リーンキャンバス",
  draftDate: (iso: string) => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日の下描き`;
  },
} as const;
