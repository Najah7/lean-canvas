import type { Metadata } from "next";
import { ja as t } from "@/features/canvas/components/CanvasList/i18n/ja";
import { CanvasList } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: t.metaTitle,
  description: t.metaDescription,
  robots: { index: false },
};

export default function CanvasesPage() {
  return <CanvasList />;
}
