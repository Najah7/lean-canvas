// What is kept here may be personal, so it must not linger on a shared computer.
const LIFETIME_MS = 24 * 60 * 60 * 1000;

type Entry<Value> = { value: Value; expiresAt: number };

// localStorage rather than sessionStorage: the signup mail link opens a new tab, which has to see it.
export function setExpiring<Value>(key: string, value: Value) {
  const entry: Entry<Value> = { value, expiresAt: Date.now() + LIFETIME_MS };
  localStorage.setItem(key, JSON.stringify(entry));
}

export function getExpiring<Value>(key: string): Value | null {
  const entry = JSON.parse(localStorage.getItem(key) ?? "null") as Entry<Value> | null;
  if (!entry) return null;
  if (entry.expiresAt > Date.now()) return entry.value;
  localStorage.removeItem(key);
  return null;
}

export function removeExpiring(key: string) {
  localStorage.removeItem(key);
}
