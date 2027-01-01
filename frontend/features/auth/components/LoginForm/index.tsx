"use client";

import { useRouter } from "next/navigation";
import { Turnstile } from "@/features/auth/components/Turnstile";
import { useHumanCheck } from "@/features/auth/hooks/useHumanCheck";
import { AuthLayout } from "@/features/auth/layout/AuthLayout";
import { i18n } from "@/i18n";
import { loginSchema, type LoginValues } from "@/features/auth/models/credentials";
import { PasswordField, SubmitButton, TextField } from "@/shared/components";
import { useZodForm } from "@/shared/form/useZodForm";
import { takeReturnPath } from "@/shared/navigation/returnPath";
import { toast } from "@/shared/notification/toast";
import { showRateLimited } from "@/shared/rateLimit/showRateLimited";
import { useLogin } from "./api/useLogin";
import styles from "./index.module.css";

const DEFAULT_VALUES: LoginValues = { email: "", password: "" };

export function LoginForm() {
  const router = useRouter();
  const { widgetKey, setToken, renew, withToken } = useHumanCheck();
  const login = useLogin({
    onSuccess: () => router.push(takeReturnPath() ?? "/canvases"),
    onFailure: (failure) => {
      renew();
      if (failure === "rateLimited") showRateLimited();
      else if (failure === "notHuman") toast.error(i18n("auth.humanCheck.failedError", "ja"));
      else
        toast.error(
          failure === "wrongCredentials" ? i18n("auth.login.credentialsError", "ja") : i18n("auth.requestFailed", "ja"),
        );
    },
  });
  const { register, errors, locked, onSubmit } = useZodForm(loginSchema, DEFAULT_VALUES);

  return (
    <AuthLayout
      heading={i18n("common.login", "ja")}
      color="blue"
      lead={i18n("auth.login.lead", "ja")}
      switchText={i18n("auth.login.switchText", "ja")}
      switchLink={{ href: "/signup", text: i18n("common.signup", "ja") }}
    >
      {/* "post" keeps the credentials out of the URL if the form is submitted before hydration. */}
      <form noValidate method="post" className={styles.form} onSubmit={onSubmit(withToken(login))}>
        <TextField
          {...register("email")}
          type="email"
          autoComplete="email"
          label={i18n("auth.emailLabel", "ja")}
          placeholder={i18n("auth.emailPlaceholder", "ja")}
          error={errors.email && i18n("auth.emailError", "ja")}
        />
        <PasswordField
          {...register("password")}
          autoComplete="current-password"
          label={i18n("auth.passwordLabel", "ja")}
          error={errors.password && i18n("auth.login.passwordError", "ja")}
        >
          <button type="button" className={styles.forgot} onClick={() => toast.info(i18n("common.preparing", "ja"))}>
            {i18n("auth.login.forgot", "ja")}
          </button>
        </PasswordField>
        <Turnstile key={widgetKey} onToken={setToken} />
        <SubmitButton text={i18n("auth.login.submit", "ja")} disabled={locked} />
      </form>
    </AuthLayout>
  );
}
