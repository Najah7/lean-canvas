// Shared, because completing the signup must spare this query when it clears the cache.
export const SIGNUP_TOKEN_QUERY_KEY = "signupToken";

// The token is in the fragment of the mail link, so that it never reaches access logs.
export const hash2token = (hash: string) => new URLSearchParams(hash.slice(1)).get("token") || null;
