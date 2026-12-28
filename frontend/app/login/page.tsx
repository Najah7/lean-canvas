import type { Metadata } from "next";
import { i18n } from "@/features/auth/components/LoginForm/i18n";
import { LoginForm } from "@/features/auth/components";

export const metadata: Metadata = {
  title: i18n("ja", "metaTitle"),
  description: i18n("ja", "metaDescription"),
  robots: { index: false },
};

export default function LoginPage() {
  return <LoginForm />;
}
