import type { Metadata } from "next";
import { i18n } from "@/i18n";
import { ExampleCanvasList } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: i18n("canvas.exampleList.metaTitle", "ja"),
  description: i18n("canvas.exampleList.metaDescription", "ja"),
  robots: { index: false },
};

export default function ExampleCanvasesPage() {
  return <ExampleCanvasList />;
}
