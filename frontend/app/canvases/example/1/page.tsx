import type { Metadata } from "next";
import { i18n } from "@/features/canvas/components/ExampleLeanCanvas/i18n";
import { ExampleLeanCanvas } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: i18n("ja", "metaTitle"),
  description: i18n("ja", "metaDescription"),
};

export default function ExampleLeanCanvasPage() {
  return <ExampleLeanCanvas />;
}
