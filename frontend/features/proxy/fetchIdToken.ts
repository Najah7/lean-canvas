export type ServiceAccountCredentials = {
  client_email: string;
  private_key: string;
  token_uri: string;
};

const ASSERTION_LIFETIME_SECONDS = 60;

export async function fetchIdToken(credentials: ServiceAccountCredentials, audience: string): Promise<string> {
  const response = await fetch(credentials.token_uri, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: await signAssertion(credentials, audience),
    }),
  });
  if (!response.ok) {
    throw new Error(`fetch ID token: ${response.status} ${await response.text()}`);
  }
  const { id_token } = (await response.json()) as { id_token: string };
  return id_token;
}

async function signAssertion(credentials: ServiceAccountCredentials, audience: string): Promise<string> {
  const issuedAt = Math.floor(Date.now() / 1000);
  const unsigned = [
    { alg: "RS256", typ: "JWT" },
    {
      iss: credentials.client_email,
      sub: credentials.client_email,
      aud: credentials.token_uri,
      target_audience: audience,
      iat: issuedAt,
      exp: issuedAt + ASSERTION_LIFETIME_SECONDS,
    },
  ]
    .map((part) => Buffer.from(JSON.stringify(part)).toString("base64url"))
    .join(".");

  const algorithm = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
  const key = await crypto.subtle.importKey("pkcs8", decodePem(credentials.private_key), algorithm, false, ["sign"]);
  const signature = await crypto.subtle.sign(algorithm, key, new TextEncoder().encode(unsigned));
  return `${unsigned}.${Buffer.from(signature).toString("base64url")}`;
}

function decodePem(pem: string) {
  return Buffer.from(pem.replace(/-----[^-]+-----|\s/g, ""), "base64");
}
