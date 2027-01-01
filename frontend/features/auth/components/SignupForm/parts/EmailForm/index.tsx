"use client";

import { useState } from "react";
import { signupSchema, type SignupValues } from "@/features/auth/models/credentials";
import { i18n } from "@/i18n";
import { SubmitButton, TextField } from "@/shared/components";
import { useZodForm } from "@/shared/form/useZodForm";
import { toast } from "@/shared/notification/toast";
import { showRateLimited } from "@/shared/rateLimit/showRateLimited";
import { useSignup } from "./api/useSignup";
import { TURNSTILE_SITE_KEY } from "./data";
import { Turnstile } from "./parts";
import styles from "./index.module.css";

const DEFAULT_VALUES: SignupValues = { email: "" };

const showLoadError = () => toast.error(i18n("auth.signup.humanCheckLoadError", "ja"));

export function EmailForm({ onSent }: { onSent: (email: string) => void }) {
  const [token, setToken] = useState("");
  // A token works once, so a failed signup needs a new widget.
  const [attempt, setAttempt] = useState(0);
  const signup = useSignup({
    onSuccess: onSent,
    onFailure: (failure) => {
      setAttempt((previous) => previous + 1);
      if (failure === "rateLimited") showRateLimited();
      else if (failure === "invalidEmail") toast.error(i18n("auth.emailError", "ja"));
      else if (failure === "notHuman") toast.error(i18n("auth.signup.notHumanError", "ja"));
      else toast.error(i18n("auth.requestFailed", "ja"));
    },
  });
  const { register, errors, locked, onSubmit } = useZodForm(signupSchema, DEFAULT_VALUES);

  const submit = (values: SignupValues) => {
    if (TURNSTILE_SITE_KEY && !token) {
      toast.info(i18n("auth.signup.checkingHuman", "ja"));
      // Rejected, so that the form can be submitted again.
      return Promise.reject(new Error("no Turnstile token yet"));
    }
    return signup(values, token);
  };

  const termsButton = (text: string) => (
    <button type="button" className={styles.termsLink} onClick={() => toast.info(i18n("common.preparing", "ja"))}>
      {text}
    </button>
  );

  return (
    // "post" keeps the input out of the URL if the form is submitted before hydration.
    <form noValidate method="post" className={styles.form} onSubmit={onSubmit(submit)}>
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
      {TURNSTILE_SITE_KEY && (
        <Turnstile key={attempt} siteKey={TURNSTILE_SITE_KEY} onToken={setToken} onLoadError={showLoadError} />
      )}
      <SubmitButton text={i18n("auth.signup.submit", "ja")} disabled={locked} />
    </form>
  );
}
