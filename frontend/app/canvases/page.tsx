import type { Metadata } from "next";
import { i18n } from "@/features/canvas/components/CanvasList/i18n";
import { CanvasList } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: i18n("ja", "metaTitle"),
  description: i18n("ja", "metaDescription"),
  robots: { index: false },
};

export default function CanvasesPage() {
  return <CanvasList />;
}
