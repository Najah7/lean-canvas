"use client";

import { Turnstile } from "@/features/auth/components/Turnstile";
import { useHumanCheck } from "@/features/auth/hooks/useHumanCheck";
import { signupSchema, type SignupValues } from "@/features/auth/models/credentials";
import { i18n } from "@/i18n";
import { SubmitButton, TextField } from "@/shared/components";
import { useZodForm } from "@/shared/form/useZodForm";
import { toast } from "@/shared/notification/toast";
import { showRateLimited } from "@/shared/rateLimit/showRateLimited";
import { useSignup } from "./api/useSignup";
import styles from "./index.module.css";

const DEFAULT_VALUES: SignupValues = { email: "" };

export function EmailForm({ onSent }: { onSent: (email: string) => void }) {
  const { widgetKey, setToken, renew, withToken } = useHumanCheck();
  const signup = useSignup({
    onSuccess: onSent,
    onFailure: (failure) => {
      renew();
      if (failure === "rateLimited") showRateLimited();
      else if (failure === "invalidEmail") toast.error(i18n("auth.emailError", "ja"));
      else if (failure === "notHuman") toast.error(i18n("auth.humanCheck.failedError", "ja"));
      else toast.error(i18n("auth.requestFailed", "ja"));
    },
  });
  const { register, errors, locked, onSubmit } = useZodForm(signupSchema, DEFAULT_VALUES);

  const termsButton = (text: string) => (
    <button type="button" className={styles.termsLink} onClick={() => toast.info(i18n("common.preparing", "ja"))}>
      {text}
    </button>
  );

  return (
    // "post" keeps the input out of the URL if the form is submitted before hydration.
    <form noValidate method="post" className={styles.form} onSubmit={onSubmit(withToken(signup))}>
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
      <p className={styles.terms}>
        {i18n("auth.signup.termsBefore", "ja")}
        {termsButton(i18n("auth.signup.terms", "ja"))}
        {i18n("auth.signup.termsBetween", "ja")}
        {termsButton(i18n("auth.signup.privacy", "ja"))}
        {i18n("auth.signup.termsAfter", "ja")}
      </p>
      <Turnstile key={widgetKey} onToken={setToken} />
      <SubmitButton text={i18n("auth.signup.submit", "ja")} disabled={locked} />
    </form>
  );
}
