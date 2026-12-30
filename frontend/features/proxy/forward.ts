import { fetchIdToken, type ServiceAccountCredentials } from "./fetchIdToken";
import { forwardRequest } from "./forwardRequest";
import { createIdTokenCache } from "./idTokenCache";

const getIdToken = createIdTokenCache(() =>
  fetchIdToken(JSON.parse(process.env.WORKER_CREDENTIALS!) as ServiceAccountCredentials, apiOrigin()),
);

// The browser calls the API on this origin, so that the session cookie works without CORS.
export async function forward(request: Request) {
  try {
    // The local API needs no ID token, so there are no credentials in development.
    const idToken = process.env.WORKER_CREDENTIALS ? await getIdToken() : undefined;
    return await forwardRequest(request, apiOrigin(), idToken);
  } catch (error) {
    console.error("forward to the API:", error);
    return Response.json({ error: "bad gateway" }, { status: 502 });
  }
}

function apiOrigin() {
  return process.env.API_ORIGIN ?? "http://localhost:8080";
}
