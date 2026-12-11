import { Types } from "mongoose";
import { env } from "../../src/config/env.js";
import type { UserRole } from "../../src/modules/auth/user.model.js";
import { JwtTokenIssuer } from "../../src/modules/auth/tokenIssuer.js";

const tokens = new JwtTokenIssuer(env.jwtSecret, "1h");

/** Issues a valid access token for a (possibly not persisted) user with the given role. */
export function tokenFor(role: UserRole, userId = new Types.ObjectId().toString()): string {
  return tokens.issue({ id: userId, name: `Test ${role}`, email: `${userId}@example.com`, role });
}

/** Authorization header for supertest's `.set(...)`. */
export function bearer(token: string): { Authorization: string } {
  return { Authorization: `Bearer ${token}` };
}

export const asAdmin = () => bearer(tokenFor("admin"));
export const asUser = () => bearer(tokenFor("user"));
