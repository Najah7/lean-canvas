export const ja = {
  progress: (emptyCount: number) =>
    emptyCount === 0
      ? "一枚、描きあがりました"
      : `あと${emptyCount}つで、一枚が描きあがります`,
} as const;
