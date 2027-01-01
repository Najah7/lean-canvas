import { getExpiring, removeExpiring, setExpiring } from "@/shared/storage/expiringStorage";

// Kept in the browser rather than in the URL, so that it survives moving between the login and signup screens.
const KEY = "returnPath";

export function setReturnPath(path: string) {
  setExpiring(KEY, path);
}

export function takeReturnPath(): string | null {
  const path = getExpiring<string>(KEY);
  removeExpiring(KEY);
  return path;
}
