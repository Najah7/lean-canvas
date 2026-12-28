"use client";

import { useRouter } from "next/navigation";
import { useSessionCheck } from "./api/useSessionCheck";

/** The list is the home of a signed-in user. */
export function SignedInRedirect() {
  const router = useRouter();
  useSessionCheck(() => router.replace("/canvases"));
  return null;
}
