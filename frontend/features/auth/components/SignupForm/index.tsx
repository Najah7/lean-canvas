"use client";

import { useRouter } from "next/navigation";
import { AuthLayout } from "@/features/auth/layout/AuthLayout";
import { i18n as authI18n } from "@/features/auth/i18n";
import { signupSchema, type SignupValues } from "@/features/auth/models/credentials";
import { PasswordField, SubmitButton, TextField } from "@/shared/components";
import { useZodForm } from "@/shared/form/useZodForm";
import { takeReturnPath } from "@/shared/navigation/returnPath";
import { toast } from "@/shared/notification/toast";
import { showRateLimited } from "@/shared/rateLimit/showRateLimited";
import { useSignup } from "./api/useSignup";
import { i18n } from "./i18n";
import styles from "./index.module.css";

const DEFAULT_VALUES: SignupValues = { displayName: "", email: "", password: "" };

export function SignupForm() {
  const router = useRouter();
  const signup = useSignup({
    onSuccess: () => router.push(takeReturnPath() ?? "/canvases"),
    onFailure: (failure) => {
      if (failure === "rateLimited") showRateLimited();
      else toast.error(failure === "emailTaken" ? i18n("ja", "emailTakenError") : authI18n("ja", "requestFailed"));
    },
  });
  const { register, errors, locked, onSubmit } = useZodForm(signupSchema, DEFAULT_VALUES);

  const termsButton = (text: string) => (
    <button type="button" className={styles.termsLink} onClick={() => toast.info(authI18n("ja", "notReady"))}>
      {text}
    </button>
  );

  return (
    <AuthLayout
      heading={i18n("ja", "heading")}
      color="yellow"
      lead={i18n("ja", "lead")}
      switchText={i18n("ja", "switchText")}
      switchLink={{ href: "/login", text: i18n("ja", "switchLink") }}
    >
      {/* "post" keeps the credentials out of the URL if the form is submitted before hydration. */}
      <form
        noValidate
        method="post"
        className={styles.form}
        onSubmit={onSubmit(signup)}
      >
        <TextField
          {...register("displayName")}
          type="text"
          autoComplete="nickname"
          label={i18n("ja", "displayNameLabel")}
          error={errors.displayName && i18n("ja", "displayNameError")}
        />
        <TextField
          {...register("email")}
          type="email"
          autoComplete="email"
          label={authI18n("ja", "emailLabel")}
          placeholder={authI18n("ja", "emailPlaceholder")}
          error={errors.email && authI18n("ja", "emailError")}
        />
        <PasswordField
          {...register("password")}
          autoComplete="new-password"
          label={authI18n("ja", "passwordLabel")}
          help={i18n("ja", "passwordRule")}
          error={errors.password && i18n("ja", "passwordRule")}
        />
        <p className={styles.terms}>
          {i18n("ja", "termsBefore")}
          {termsButton(i18n("ja", "terms"))}
          {i18n("ja", "termsBetween")}
          {termsButton(i18n("ja", "privacy"))}
          {i18n("ja", "termsAfter")}
        </p>
        <SubmitButton text={i18n("ja", "submit")} disabled={locked} />
      </form>
    </AuthLayout>
  );
}
