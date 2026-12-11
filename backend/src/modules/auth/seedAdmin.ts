import { parseOrThrow } from "../../shared/http/validate.js";
import { registerSchema } from "./auth.schemas.js";
import type { PasswordHasher } from "./passwordHasher.js";
import { DuplicateEmailError, type UserRepository } from "./user.repository.js";

export interface SeedAdminInput {
  name: string;
  email: string;
  password: string;
}

export type SeedAdminResult = "created" | "already-exists";

/**
 * Creates the admin account. This is the only way an admin can exist: the
 * public register endpoint always creates plain users.
 *
 * Idempotent: if the email is already registered, nothing is changed, so the
 * seed can be re-run safely without resetting an existing password.
 */
export async function seedAdmin(
  deps: { users: UserRepository; passwords: PasswordHasher },
  input: SeedAdminInput,
): Promise<SeedAdminResult> {
  // Same rules as self-registration, so the admin's credentials are never weaker.
  const { name, email, password } = parseOrThrow(registerSchema, input);

  if (await deps.users.existsByEmail(email)) return "already-exists";

  try {
    const passwordHash = await deps.passwords.hash(password);
    await deps.users.create({ name, email, passwordHash, role: "admin" });
    return "created";
  } catch (error) {
    if (error instanceof DuplicateEmailError) return "already-exists";
    throw error;
  }
}
