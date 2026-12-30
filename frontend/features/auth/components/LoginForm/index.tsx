"use client";

import { useRouter } from "next/navigation";
import { AuthLayout } from "@/features/auth/layout/AuthLayout";
import { i18n as authI18n } from "@/features/auth/i18n";
import { loginSchema, type LoginValues } from "@/features/auth/models/credentials";
import { PasswordField, SubmitButton, TextField } from "@/shared/components";
import { useZodForm } from "@/shared/form/useZodForm";
import { takeReturnPath } from "@/shared/navigation/returnPath";
import { toast } from "@/shared/notification/toast";
import { showRateLimited } from "@/shared/rateLimit/showRateLimited";
import { useLogin } from "./api/useLogin";
import { i18n } from "./i18n";
import styles from "./index.module.css";

const DEFAULT_VALUES: LoginValues = { email: "", password: "" };

export function LoginForm() {
  const router = useRouter();
  const login = useLogin({
    onSuccess: () => router.push(takeReturnPath() ?? "/canvases"),
    onFailure: (failure) => {
      if (failure === "rateLimited") showRateLimited();
      else toast.error(failure === "wrongCredentials" ? i18n("ja", "credentialsError") : authI18n("ja", "requestFailed"));
    },
  });
  const { register, errors, locked, onSubmit } = useZodForm(loginSchema, DEFAULT_VALUES);

  return (
    <AuthLayout
      heading={i18n("ja", "heading")}
      color="blue"
      lead={i18n("ja", "lead")}
      switchText={i18n("ja", "switchText")}
      switchLink={{ href: "/signup", text: i18n("ja", "switchLink") }}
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
          label={authI18n("ja", "emailLabel")}
          placeholder={authI18n("ja", "emailPlaceholder")}
          error={errors.email && authI18n("ja", "emailError")}
        />
        <PasswordField
          {...register("password")}
          autoComplete="current-password"
          label={authI18n("ja", "passwordLabel")}
          error={errors.password && i18n("ja", "passwordError")}
        >
          <button type="button" className={styles.forgot} onClick={() => toast.info(authI18n("ja", "notReady"))}>
            {i18n("ja", "forgot")}
          </button>
        </PasswordField>
        <SubmitButton text={i18n("ja", "submit")} disabled={locked} />
      </form>
    </AuthLayout>
  );
}
