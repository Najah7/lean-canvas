import type { Metadata } from "next";
import { i18n } from "@/i18n";
import { CanvasEditor } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: i18n("canvas.editor.metaTitle", "ja"),
  description: i18n("canvas.editor.metaDescription", "ja"),
};

export default function CanvasPage() {
  return <CanvasEditor />;
}
