// Counted in code points as the backend does, while String.length counts an emoji twice.
export function countCharacters(value: string): number {
  return [...value].length;
}

export function isTooLong(value: string, max: number): boolean {
  return countCharacters(value) > max;
}
