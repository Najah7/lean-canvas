import type { Metadata } from "next";
import { i18n } from "@/i18n";
import { SavedCanvasHistory } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: i18n("canvas.history.metaTitle", "ja"),
  description: i18n("canvas.history.metaDescription", "ja"),
  robots: { index: false },
};

export default function CanvasHistoryPage() {
  return <SavedCanvasHistory />;
}
