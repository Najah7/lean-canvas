import type { Metadata } from "next";
import { i18n } from "@/i18n";
import { ExampleLeanCanvas } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: i18n("common.example", "ja"),
  description: i18n("canvas.example.metaDescription", "ja"),
};

export default function ExampleLeanCanvasPage() {
  return <ExampleLeanCanvas />;
}
