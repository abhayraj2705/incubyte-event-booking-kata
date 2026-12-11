import { z } from "zod";

/** Emails are compared and stored trimmed and lowercased everywhere. */
const email = z.string().trim().toLowerCase().pipe(z.email("Email must be a valid email address"));

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email,
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
  email,
  // No length rule here: login must not reveal the password policy, only reject empty input.
  password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
