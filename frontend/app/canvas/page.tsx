import type { Metadata } from "next";
import { ja as t } from "@/features/canvas/components/LeanCanvas/i18n/ja";
import { LeanCanvas } from "@/features/canvas/components";

export const metadata: Metadata = {
  title: t.metaTitle,
  description: t.metaDescription,
};

export default function CanvasPage() {
  return <LeanCanvas />;
}
