import type { Metadata } from "next";
import { ja as t } from "@/features/canvas/components/ExampleLeanCanvas/i18n/ja";
import { ExampleLeanCanvas } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: t.metaTitle,
  description: t.metaDescription,
};

export default function ExampleLeanCanvasPage() {
  return <ExampleLeanCanvas />;
}
