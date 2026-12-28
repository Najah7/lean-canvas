import type { Metadata } from "next";
import { ja as t } from "@/features/auth/components/SignupForm/i18n/ja";
import { SignupForm } from "@/features/auth/components";

export const metadata: Metadata = {
  title: t.metaTitle,
  description: t.metaDescription,
  robots: { index: false },
};

export default function SignupPage() {
  return <SignupForm />;
}
