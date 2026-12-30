// Kept in the tab rather than in the URL, so that it survives moving between the login and signup screens.
const KEY = "returnPath";

export function setReturnPath(path: string) {
  sessionStorage.setItem(KEY, path);
}

export function takeReturnPath(): string | null {
  const path = sessionStorage.getItem(KEY);
  sessionStorage.removeItem(KEY);
  return path;
}
