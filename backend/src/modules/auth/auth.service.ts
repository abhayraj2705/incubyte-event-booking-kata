import { ConflictError } from "../../shared/errors/AppError.js";
import type { RegisterInput } from "./auth.schemas.js";
import type { PasswordHasher } from "./passwordHasher.js";
import type { TokenIssuer } from "./tokenIssuer.js";
import { DuplicateEmailError, type User, type UserRepository } from "./user.repository.js";

export interface AuthResult {
  user: User;
  token: string;
}

/**
 * Account use cases. Depends only on abstractions (repository, hasher, token
 * issuer), so it has no knowledge of MongoDB, bcrypt or JWT.
 */
export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly passwords: PasswordHasher,
    private readonly tokens: TokenIssuer,
  ) {}

  /**
   * Registers a new account. The role is always "user": admins are created only
   * by the seed script, never through the public API.
   */
  async register(input: RegisterInput): Promise<AuthResult> {
    if (await this.users.existsByEmail(input.email)) throw emailTaken(input.email);

    const passwordHash = await this.passwords.hash(input.password);
    let user: User;
    try {
      user = await this.users.create({ name: input.name, email: input.email, passwordHash, role: "user" });
    } catch (error) {
      // Two simultaneous registrations can both pass the check above; the unique index decides.
      if (error instanceof DuplicateEmailError) throw emailTaken(input.email);
      throw error;
    }

    return { user, token: this.tokens.issue(user) };
  }
}

function emailTaken(email: string): ConflictError {
  return new ConflictError("EMAIL_ALREADY_REGISTERED", `The email ${email} is already registered`);
}
