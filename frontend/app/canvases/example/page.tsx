import type { Metadata } from "next";
import { ja as t } from "@/features/canvas/components/ExampleCanvasList/i18n/ja";
import { ExampleCanvasList } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: t.metaTitle,
  description: t.metaDescription,
  robots: { index: false },
};

export default function ExampleCanvasesPage() {
  return <ExampleCanvasList />;
}
