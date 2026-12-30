const REFRESH_BEFORE_EXPIRY_MS = 5 * 60 * 1000;

export function createIdTokenCache(fetchToken: () => Promise<string>) {
  let cached: { token: string; refreshAt: number } | undefined;

  return async () => {
    if (cached && Date.now() < cached.refreshAt) return cached.token;
    // The pending promise is not shared: a Worker cannot await the I/O of another request.
    const token = await fetchToken();
    cached = { token, refreshAt: token2expiry(token) - REFRESH_BEFORE_EXPIRY_MS };
    return token;
  };
}

function token2expiry(token: string): number {
  const { exp } = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()) as { exp: number };
  return exp * 1000;
}
