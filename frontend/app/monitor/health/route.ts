import { connection } from "next/server";

export async function GET() {
  // Without this the response is prerendered at build time and says nothing about the running server.
  await connection();
  return Response.json({ status: "ok" });
}
