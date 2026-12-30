import { forward } from "./forward";

// With a query, the Swagger handler of the API serves the stock page of Swagger UI, which shows a sample spec
// of another site on this origin.
export function forwardDocs(request: Request) {
  const url = new URL(request.url);
  url.search = "";
  return forward(new Request(url, request));
}
