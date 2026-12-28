"use client";

import { useRouter } from "next/navigation";
import { AuthLayout } from "@/features/auth/layout/AuthLayout";
import { ja as authText } from "@/features/auth/i18n/ja";
import { loginSchema, type LoginValues } from "@/features/auth/models/credentials";
import { PasswordField, SubmitButton, TextField } from "@/shared/components";
import { useZodForm } from "@/shared/form/useZodForm";
import { toast } from "@/shared/notification/toast";
import { useLogin } from "./api/useLogin";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

const DEFAULT_VALUES: LoginValues = { email: "", password: "" };

export function LoginForm() {
  const router = useRouter();
  const login = useLogin({
    onSuccess: () => router.push("/canvases"),
    onFailure: (failure) =>
      toast.error(failure === "wrongCredentials" ? t.credentialsError : authText.requestFailed),
  });
  const { register, errors, locked, onSubmit } = useZodForm(loginSchema, DEFAULT_VALUES);

  return (
    <AuthLayout
      heading={t.heading}
      color="blue"
      lead={t.lead}
      switchText={t.switchText}
      switchLink={{ href: "/signup", text: t.switchLink }}
    >
      {/* "post" keeps the credentials out of the URL if the form is submitted before hydration. */}
      <form
        noValidate
        method="post"
        className={styles.form}
        onSubmit={onSubmit(login)}
      >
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
          autoComplete="current-password"
          label={authText.passwordLabel}
          error={errors.password && t.passwordError}
        >
          <button type="button" className={styles.forgot} onClick={() => toast.info(authText.notReady)}>
            {t.forgot}
          </button>
        </PasswordField>
        <SubmitButton text={t.submit} disabled={locked} />
      </form>
    </AuthLayout>
  );
}
