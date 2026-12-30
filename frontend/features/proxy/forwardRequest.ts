const ID_TOKEN_HEADER = "x-serverless-authorization";

// The API limits requests by it. It cannot see the address of the browser by itself.
const CLIENT_IP_HEADER = "x-client-ip";

// They describe the connection to this server, not the one to the API.
const CONNECTION_HEADERS = ["connection", "content-length", "expect", "host", "keep-alive", "transfer-encoding", "upgrade"];

// fetch has already decoded the body.
const ENCODING_HEADERS = ["content-encoding", "content-length", "transfer-encoding"];

export async function forwardRequest(request: Request, origin: string, idToken?: string): Promise<Response> {
  const { pathname, search } = new URL(request.url);
  const headers = without(request.headers, [...CONNECTION_HEADERS, ID_TOKEN_HEADER, CLIENT_IP_HEADER]);
  // Cloudflare sets it on the request to the Worker and overrides what the browser sends.
  const clientIp = request.headers.get("cf-connecting-ip");
  if (clientIp) headers.set(CLIENT_IP_HEADER, clientIp);
  if (idToken) headers.set(ID_TOKEN_HEADER, `Bearer ${idToken}`);

  const response = await fetch(`${origin}${pathname}${search}`, {
    method: request.method,
    headers,
    body: request.body ? await request.arrayBuffer() : undefined,
    redirect: "manual",
  });
  return new Response(response.body, {
    status: response.status,
    headers: without(response.headers, ENCODING_HEADERS),
  });
}

function without(source: Headers, names: string[]): Headers {
  const headers = new Headers(source);
  names.forEach((name) => headers.delete(name));
  return headers;
}
