import type { Metadata } from "next";
import { i18n } from "@/features/canvas/components/ExampleCanvasList/i18n";
import { ExampleCanvasList } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: i18n("ja", "metaTitle"),
  description: i18n("ja", "metaDescription"),
  robots: { index: false },
};

export default function ExampleCanvasesPage() {
  return <ExampleCanvasList />;
}
