import type { Metadata } from "next";
import { ja as t } from "@/features/canvas/components/CanvasEditor/i18n/ja";
import { CanvasEditor } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: t.metaTitle,
  description: t.metaDescription,
};

export default function CanvasPage() {
  return <CanvasEditor />;
}
