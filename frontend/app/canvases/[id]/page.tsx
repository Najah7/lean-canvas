import type { Metadata } from "next";
import { i18n } from "@/features/canvas/components/CanvasEditor/i18n";
import { CanvasScreen } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: i18n("ja", "metaTitle"),
  description: i18n("ja", "metaDescription"),
  robots: { index: false },
  // The URL of a shared canvas holds its token.
  referrer: "no-referrer",
};

export default function SavedCanvasPage() {
  return <CanvasScreen />;
}
