import { defineConfig } from "orval";

export default defineConfig({
  api: {
    input: { target: "../backend/docs/swagger.json" },
    output: {
      mode: "tags-split",
      target: "generated/orval/endpoints",
      schemas: "generated/orval/model",
      client: "react-query",
      httpClient: "fetch",
      baseUrl: "/api/v1",
      override: { fetch: { forceSuccessResponse: true } },
      clean: true,
    },
  },
});
