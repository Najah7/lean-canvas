import type { Metadata } from "next";
import { i18n } from "@/i18n";
import { SignupForm } from "@/features/auth/components";

export const metadata: Metadata = {
  title: i18n("common.signup", "ja"),
  description: i18n("auth.signup.metaDescription", "ja"),
  robots: { index: false },
};

export default function SignupPage() {
  return <SignupForm />;
}
