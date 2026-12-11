import type { PasswordHasher } from "./passwordHasher.js";
import type { UserRepository } from "./user.repository.js";

export interface SeedAdminInput {
  name: string;
  email: string;
  password: string;
}

export type SeedAdminResult = "created" | "already-exists";

// Stub: not implemented yet (see tests/integration/seedAdmin.test.ts).
export async function seedAdmin(
  _deps: { users: UserRepository; passwords: PasswordHasher },
  _input: SeedAdminInput,
): Promise<SeedAdminResult> {
  return "already-exists";
}
