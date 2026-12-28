import type { Metadata } from "next";
import { i18n } from "@/features/canvas/components/CanvasEditor/i18n";
import { CanvasEditor } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: i18n("ja", "metaTitle"),
  description: i18n("ja", "metaDescription"),
};

export default function CanvasPage() {
  return <CanvasEditor />;
}
