"use client";

import { useRouter } from "next/navigation";
import { completeSignupSchema, type CompleteSignupValues } from "@/features/auth/models/credentials";
import { i18n } from "@/i18n";
import { PasswordField, SubmitButton, TextField } from "@/shared/components";
import { useZodForm } from "@/shared/form/useZodForm";
import { takeReturnPath } from "@/shared/navigation/returnPath";
import { toast } from "@/shared/notification/toast";
import { showRateLimited } from "@/shared/rateLimit/showRateLimited";
import { useCompleteSignup } from "./api/useCompleteSignup";
import styles from "./index.module.css";

const DEFAULT_VALUES: CompleteSignupValues = { displayName: "", password: "" };

type Props = {
  token: string;
  email: string;
  onBlocked: (reason: "emailTaken" | "invalidToken") => void;
};

export function AccountForm({ token, email, onBlocked }: Props) {
  const router = useRouter();
  const complete = useCompleteSignup({
    onSuccess: () => router.push(takeReturnPath() ?? "/canvases"),
    onFailure: (failure) => {
      if (failure === "rateLimited") showRateLimited();
      else if (failure === "requestFailed") toast.error(i18n("auth.requestFailed", "ja"));
      else onBlocked(failure);
    },
  });
  const { register, errors, locked, onSubmit } = useZodForm(completeSignupSchema, DEFAULT_VALUES);

  return (
    // "post" keeps the credentials out of the URL if the form is submitted before hydration.
    <form noValidate method="post" className={styles.form} onSubmit={onSubmit((values) => complete(token, values))}>
      {/* Shown as the user name, so that password managers save it with the password. */}
      <TextField
        type="email"
        name="email"
        autoComplete="username"
        label={i18n("auth.emailLabel", "ja")}
        value={email}
        readOnly
      />
      <TextField
        {...register("displayName")}
        type="text"
        autoComplete="nickname"
        label={i18n("auth.completeSignup.displayNameLabel", "ja")}
        error={
          errors.displayName &&
          i18n(
            errors.displayName.type === "custom"
              ? "auth.completeSignup.displayNameTooLongError"
              : "auth.completeSignup.displayNameError",
            "ja",
          )
        }
      />
      <PasswordField
        {...register("password")}
        autoComplete="new-password"
        label={i18n("auth.passwordLabel", "ja")}
        help={i18n("auth.completeSignup.passwordRule", "ja")}
        error={errors.password && i18n("auth.completeSignup.passwordRule", "ja")}
      />
      <SubmitButton text={i18n("auth.completeSignup.submit", "ja")} disabled={locked} />
    </form>
  );
}
