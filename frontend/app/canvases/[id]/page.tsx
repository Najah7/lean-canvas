import type { Metadata } from "next";
import { i18n } from "@/i18n";
import { CanvasScreen } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: i18n("canvas.editor.metaTitle", "ja"),
  description: i18n("canvas.editor.metaDescription", "ja"),
  robots: { index: false },
  // The URL of a shared canvas holds its token.
  referrer: "no-referrer",
};

export default function SavedCanvasPage() {
  return <CanvasScreen />;
}
