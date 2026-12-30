import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { forwardRequest } from "./forwardRequest";

let sent: { url: string; init: RequestInit & { headers: Headers } };
let answer: Response;

beforeEach(() => {
  answer = new Response(null, { status: 204 });
  vi.stubGlobal("fetch", async (url: string, init: typeof sent.init) => {
    sent = { url, init };
    return answer;
  });
});
afterEach(() => vi.unstubAllGlobals());

it("keeps the method, path, query, body and cookies", async () => {
  const request = new Request("https://app.example/api/v1/canvases/1:open?a=%20b", {
    method: "POST",
    headers: { cookie: "session=1" },
    body: "{}",
  });
  const response = await forwardRequest(request, "https://api.example");
  expect(response.status).toBe(204);
  expect(sent.url).toBe("https://api.example/api/v1/canvases/1:open?a=%20b");
  expect(sent.init.method).toBe("POST");
  expect(new TextDecoder().decode(sent.init.body as ArrayBuffer)).toBe("{}");
  expect(sent.init.headers.get("cookie")).toBe("session=1");
});

it("sends the ID token in place of the one of the client", async () => {
  const request = new Request("https://app.example/api/v1/me", {
    headers: { "X-Serverless-Authorization": "Bearer forged" },
  });
  await forwardRequest(request, "https://api.example", "id-token");
  expect(sent.init.headers.get("x-serverless-authorization")).toBe("Bearer id-token");
  await forwardRequest(request, "https://api.example");
  expect(sent.init.headers.has("x-serverless-authorization")).toBe(false);
});

it("returns every cookie and drops the encoding of the decoded body", async () => {
  const headers = new Headers({ "Content-Encoding": "gzip" });
  headers.append("Set-Cookie", "a=1");
  headers.append("Set-Cookie", "b=2");
  answer = new Response("{}", { headers });
  const response = await forwardRequest(new Request("https://app.example/api/v1/me"), "https://api.example");
  expect(response.headers.getSetCookie()).toEqual(["a=1", "b=2"]);
  expect(response.headers.has("content-encoding")).toBe(false);
});

it("tells the address Cloudflare saw in place of the one the client claims", async () => {
  const request = new Request("https://app.example/api/v1/me", {
    headers: { "X-Client-IP": "forged", "CF-Connecting-IP": "203.0.113.7" },
  });
  await forwardRequest(request, "https://api.example");
  expect(sent.init.headers.get("x-client-ip")).toBe("203.0.113.7");
  await forwardRequest(new Request("https://app.example/api/v1/me", { headers: { "X-Client-IP": "forged" } }), "https://api.example");
  expect(sent.init.headers.has("x-client-ip")).toBe(false);
});
