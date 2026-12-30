import type { Metadata } from "next";
import { i18n } from "@/i18n";
import { CanvasList } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: i18n("canvas.list.metaTitle", "ja"),
  description: i18n("canvas.list.metaDescription", "ja"),
  robots: { index: false },
};

export default function CanvasesPage() {
  return <CanvasList />;
}
