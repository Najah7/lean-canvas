export const PROFILE_KEY = "lean-canvas:profile";

/** Promises so that this can be swapped for an API. Writes reject when the storage is unavailable or full. */
export async function loadDisplayName(): Promise<string> {
  try {
    const data: unknown = JSON.parse(window.localStorage.getItem(PROFILE_KEY) ?? "null");
    if (typeof data === "object" && data !== null && "displayName" in data) {
      return typeof data.displayName === "string" ? data.displayName : "";
    }
  } catch {
    // The name is only decoration, so fall back to "not set" instead of failing the screen.
  }
  return "";
}

export async function saveDisplayName(displayName: string): Promise<void> {
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ displayName }));
}

export async function clearDisplayName(): Promise<void> {
  window.localStorage.removeItem(PROFILE_KEY);
}
