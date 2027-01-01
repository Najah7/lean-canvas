import { z } from "zod";
import { isTooLong } from "@/shared/models/textLength";

export const PASSWORD_MIN_LENGTH = 8;
// The backend rejects what is longer, so these must match its limits.
export const DISPLAY_NAME_MAX_LENGTH = 50;
export const EMAIL_MAX_LENGTH = 254;

// Deliberately loose: only a real mail server can tell whether an address exists.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const email = z.string().regex(EMAIL_PATTERN);

export const loginSchema = z.object({
  email,
  password: z.string().min(1),
});

export const signupSchema = z.object({
  email: email.refine((value) => !isTooLong(value, EMAIL_MAX_LENGTH)),
});

export const completeSignupSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1)
    .refine((value) => !isTooLong(value, DISPLAY_NAME_MAX_LENGTH)),
  password: z.string().min(PASSWORD_MIN_LENGTH),
});

export type LoginValues = z.infer<typeof loginSchema>;

export type SignupValues = z.infer<typeof signupSchema>;

export type CompleteSignupValues = z.infer<typeof completeSignupSchema>;
