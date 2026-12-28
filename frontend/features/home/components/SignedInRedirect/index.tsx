"use client";

import { redirect } from "next/navigation";
import { useSessionCheck } from "./api/useSessionCheck";

/** The list is the home of a signed-in user. */
export function SignedInRedirect() {
  if (useSessionCheck()) redirect("/canvases");
  return null;
}
