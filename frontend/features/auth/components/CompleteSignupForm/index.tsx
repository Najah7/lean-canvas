"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { AuthNotice } from "@/features/auth/components/AuthNotice";
import { AuthLayout } from "@/features/auth/layout/AuthLayout";
import { hash2token } from "@/features/auth/models/signupToken";
import { i18n } from "@/i18n";
import { useResetOnHide } from "@/shared/form/useResetOnHide";
import { useSignupEmail } from "./api/useSignupEmail";
import { AccountForm } from "./parts";

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

const getSnapshot = () => window.location.hash;
// The server never receives the fragment.
const getServerSnapshot = () => null;

const checking = () => <AuthNotice message={i18n("auth.completeSignup.checking", "ja")} />;

const invalidLink = () => (
  <AuthNotice
    message={i18n("auth.completeSignup.invalidLink", "ja")}
    action={{ href: "/signup", text: i18n("auth.completeSignup.startOver", "ja") }}
  />
);

function Verified({ token }: { token: string }) {
  const signup = useSignupEmail(token);
  const [blocked, setBlocked] = useState<"emailTaken" | "invalidToken" | null>(null);
  const unblock = useCallback(() => setBlocked(null), []);
  useResetOnHide(unblock);

  if (blocked === "emailTaken")
    return (
      <AuthNotice
        message={i18n("auth.completeSignup.emailTakenError", "ja")}
        action={{ href: "/login", text: i18n("common.login", "ja") }}
      />
    );
  if (blocked === "invalidToken" || signup.status === "invalid") return invalidLink();
  if (signup.status === "loading") return checking();
  if (signup.status === "failed")
    return (
      <AuthNotice
        message={i18n("auth.requestFailed", "ja")}
        action={{ text: i18n("auth.completeSignup.retry", "ja"), onClick: signup.retry }}
      />
    );
  return <AccountForm token={token} email={signup.email} onBlocked={setBlocked} />;
}

export function CompleteSignupForm() {
  const hash = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const token = hash === null ? null : hash2token(hash);

  return (
    <AuthLayout
      heading={i18n("common.signup", "ja")}
      color="yellow"
      lead={i18n("auth.completeSignup.lead", "ja")}
      switchText={i18n("auth.registeredPrompt", "ja")}
      switchLink={{ href: "/login", text: i18n("common.login", "ja") }}
    >
      {hash === null ? checking() : token === null ? invalidLink() : <Verified key={token} token={token} />}
    </AuthLayout>
  );
}
