"use client";

import { useRouter } from "next/navigation";
import { AuthLayout } from "@/features/auth/layout/AuthLayout";
import { ja as authText } from "@/features/auth/i18n/ja";
import { signupSchema, type SignupValues } from "@/features/auth/models/credentials";
import { saveDisplayName } from "@/shared/account/profile";
import { PasswordField, SubmitButton, TextField } from "@/shared/components";
import { useZodForm } from "@/shared/form/useZodForm";
import { toast } from "@/shared/notification/toast";
import { useSignup } from "./api/useSignup";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

const DEFAULT_VALUES: SignupValues = { displayName: "", email: "", password: "" };

export function SignupForm() {
  const router = useRouter();
  const signup = useSignup({
    onFailure: (failure) => toast.error(failure === "emailTaken" ? t.emailTakenError : authText.requestFailed),
  });
  const { register, errors, locked, onSubmit } = useZodForm(signupSchema, DEFAULT_VALUES);

  const submit = onSubmit(async (values) => {
    await signup(values);
    try {
      await saveDisplayName(values.displayName);
    } catch {
      // The API does not keep the name yet, and it is only decoration, so it must not block the way to the list.
    }
    router.push("/canvases");
  });

  const termsButton = (text: string) => (
    <button type="button" className={styles.termsLink} onClick={() => toast.info(authText.notReady)}>
      {text}
    </button>
  );

  return (
    <AuthLayout
      heading={t.heading}
      color="yellow"
      lead={t.lead}
      switchText={t.switchText}
      switchLink={{ href: "/login", text: t.switchLink }}
    >
      {/* "post" keeps the credentials out of the URL if the form is submitted before hydration. */}
      <form
        noValidate
        method="post"
        className={styles.form}
        onSubmit={submit}
      >
        <TextField
          {...register("displayName")}
          type="text"
          autoComplete="nickname"
          label={t.displayNameLabel}
          error={errors.displayName && t.displayNameError}
        />
        <TextField
          {...register("email")}
          type="email"
          autoComplete="email"
          label={authText.emailLabel}
          placeholder={authText.emailPlaceholder}
          error={errors.email && authText.emailError}
        />
        <PasswordField
          {...register("password")}
          autoComplete="new-password"
          label={authText.passwordLabel}
          help={t.passwordRule}
          error={errors.password && t.passwordRule}
        />
        <p className={styles.terms}>
          {t.termsBefore}
          {termsButton(t.terms)}
          {t.termsBetween}
          {termsButton(t.privacy)}
          {t.termsAfter}
        </p>
        <SubmitButton text={t.submit} disabled={locked} />
      </form>
    </AuthLayout>
  );
}
