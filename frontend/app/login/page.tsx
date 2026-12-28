import type { Metadata } from "next";
import { ja as t } from "@/features/auth/components/LoginForm/i18n/ja";
import { LoginForm } from "@/features/auth/components";

export const metadata: Metadata = {
  title: t.metaTitle,
  description: t.metaDescription,
  robots: { index: false },
};

export default function LoginPage() {
  return <LoginForm />;
}
