import type { Metadata } from "next";
import { i18n } from "@/features/auth/components/SignupForm/i18n";
import { SignupForm } from "@/features/auth/components";

export const metadata: Metadata = {
  title: i18n("ja", "metaTitle"),
  description: i18n("ja", "metaDescription"),
  robots: { index: false },
};

export default function SignupPage() {
  return <SignupForm />;
}
