import { generateKeyPairSync, verify } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import { fetchIdToken } from "./fetchIdToken";

afterEach(() => vi.unstubAllGlobals());

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const credentials = {
  client_email: "worker@example.iam.gserviceaccount.com",
  private_key: privateKey.export({ type: "pkcs8", format: "pem" }) as string,
  token_uri: "https://token.example/token",
};

it("exchanges an assertion signed with the key for an ID token", async () => {
  let sent = new URLSearchParams();
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    sent = init.body as URLSearchParams;
    return Response.json({ id_token: "id-token" });
  });

  await expect(fetchIdToken(credentials, "https://api.example")).resolves.toBe("id-token");

  const [header, payload, signature] = sent.get("assertion")!.split(".");
  expect(
    verify("RSA-SHA256", Buffer.from(`${header}.${payload}`), publicKey, Buffer.from(signature, "base64url")),
  ).toBe(true);
  expect(JSON.parse(Buffer.from(payload, "base64url").toString())).toMatchObject({
    iss: credentials.client_email,
    aud: credentials.token_uri,
    target_audience: "https://api.example",
  });
});

it("fails when the token is refused", async () => {
  vi.stubGlobal("fetch", async () => new Response("invalid_grant", { status: 400 }));
  await expect(fetchIdToken(credentials, "https://api.example")).rejects.toThrow("400 invalid_grant");
});
