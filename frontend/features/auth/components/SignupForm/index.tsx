"use client";

import { useRouter } from "next/navigation";
import { AuthLayout } from "@/features/auth/layout/AuthLayout";
import { i18n } from "@/i18n";
import { signupSchema, type SignupValues } from "@/features/auth/models/credentials";
import { PasswordField, SubmitButton, TextField } from "@/shared/components";
import { useZodForm } from "@/shared/form/useZodForm";
import { takeReturnPath } from "@/shared/navigation/returnPath";
import { toast } from "@/shared/notification/toast";
import { showRateLimited } from "@/shared/rateLimit/showRateLimited";
import { useSignup } from "./api/useSignup";
import styles from "./index.module.css";

const DEFAULT_VALUES: SignupValues = { displayName: "", email: "", password: "" };

export function SignupForm() {
  const router = useRouter();
  const signup = useSignup({
    onSuccess: () => router.push(takeReturnPath() ?? "/canvases"),
    onFailure: (failure) => {
      if (failure === "rateLimited") showRateLimited();
      else
        toast.error(
          failure === "emailTaken" ? i18n("auth.signup.emailTakenError", "ja") : i18n("auth.requestFailed", "ja"),
        );
    },
  });
  const { register, errors, locked, onSubmit } = useZodForm(signupSchema, DEFAULT_VALUES);

  const termsButton = (text: string) => (
    <button type="button" className={styles.termsLink} onClick={() => toast.info(i18n("common.preparing", "ja"))}>
      {text}
    </button>
  );

  return (
    <AuthLayout
      heading={i18n("common.signup", "ja")}
      color="yellow"
      lead={i18n("auth.signup.lead", "ja")}
      switchText={i18n("auth.signup.switchText", "ja")}
      switchLink={{ href: "/login", text: i18n("common.login", "ja") }}
    >
      {/* "post" keeps the credentials out of the URL if the form is submitted before hydration. */}
      <form noValidate method="post" className={styles.form} onSubmit={onSubmit(signup)}>
        <TextField
          {...register("displayName")}
          type="text"
          autoComplete="nickname"
          label={i18n("auth.signup.displayNameLabel", "ja")}
          error={
            errors.displayName &&
            i18n(
              errors.displayName.type === "custom"
                ? "auth.signup.displayNameTooLongError"
                : "auth.signup.displayNameError",
              "ja",
            )
          }
        />
        <TextField
          {...register("email")}
          type="email"
          autoComplete="email"
          label={i18n("auth.emailLabel", "ja")}
          placeholder={i18n("auth.emailPlaceholder", "ja")}
          error={
            errors.email &&
            i18n(errors.email.type === "custom" ? "auth.signup.emailTooLongError" : "auth.emailError", "ja")
          }
        />
        <PasswordField
          {...register("password")}
          autoComplete="new-password"
          label={i18n("auth.passwordLabel", "ja")}
          help={i18n("auth.signup.passwordRule", "ja")}
          error={errors.password && i18n("auth.signup.passwordRule", "ja")}
        />
        <p className={styles.terms}>
          {i18n("auth.signup.termsBefore", "ja")}
          {termsButton(i18n("auth.signup.terms", "ja"))}
          {i18n("auth.signup.termsBetween", "ja")}
          {termsButton(i18n("auth.signup.privacy", "ja"))}
          {i18n("auth.signup.termsAfter", "ja")}
        </p>
        <SubmitButton text={i18n("auth.signup.submit", "ja")} disabled={locked} />
      </form>
    </AuthLayout>
  );
}
