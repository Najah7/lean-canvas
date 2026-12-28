import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;

// Deliberately loose: only a real mail server can tell whether an address exists.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const email = z.string().regex(EMAIL_PATTERN);

export const loginSchema = z.object({
  email,
  password: z.string().min(1),
});

export const signupSchema = z.object({
  displayName: z.string().trim().min(1),
  email,
  password: z.string().min(PASSWORD_MIN_LENGTH),
});

export type LoginValues = z.infer<typeof loginSchema>;

export type SignupValues = z.infer<typeof signupSchema>;
