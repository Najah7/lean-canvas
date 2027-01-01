"use client";

import { useCallback, useState } from "react";
import { AuthNotice } from "@/features/auth/components/AuthNotice";
import { AuthLayout } from "@/features/auth/layout/AuthLayout";
import { i18n } from "@/i18n";
import { useResetOnHide } from "@/shared/form/useResetOnHide";
import { EmailForm } from "./parts";

export function SignupForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const startOver = useCallback(() => setSentTo(null), []);
  useResetOnHide(startOver);

  return (
    <AuthLayout
      heading={i18n("common.signup", "ja")}
      color="yellow"
      lead={i18n("auth.signup.lead", "ja")}
      switchText={i18n("auth.registeredPrompt", "ja")}
      switchLink={{ href: "/login", text: i18n("common.login", "ja") }}
    >
      {sentTo === null ? (
        <EmailForm onSent={setSentTo} />
      ) : (
        <AuthNotice
          message={i18n("auth.signup.mailSent", "ja")(sentTo)}
          note={i18n("auth.signup.mailSentNote", "ja")}
          action={{ text: i18n("auth.signup.startOver", "ja"), onClick: startOver }}
        />
      )}
    </AuthLayout>
  );
}
