import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ConflictError } from "../../shared/errors/AppError.js";
import type { RegisterInput } from "./auth.schemas.js";
import { DuplicateEmailError, type User, type UserRepository } from "./user.repository.js";

export interface AuthResult {
  user: User;
  token: string;
}

export interface AuthServiceOptions {
  jwtSecret: string;
  jwtExpiresIn: string;
}

const BCRYPT_ROUNDS = 10;

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly options: AuthServiceOptions,
  ) {}

  /**
   * Registers a new account. The role is always "user": admins are created only
   * by the seed script, never through the public API.
   */
  async register(input: RegisterInput): Promise<AuthResult> {
    if (await this.users.existsByEmail(input.email)) throw emailTaken(input.email);

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    let user: User;
    try {
      user = await this.users.create({ name: input.name, email: input.email, passwordHash, role: "user" });
    } catch (error) {
      // Two simultaneous registrations can both pass the check above; the unique index decides.
      if (error instanceof DuplicateEmailError) throw emailTaken(input.email);
      throw error;
    }

    const token = jwt.sign({ role: user.role }, this.options.jwtSecret, {
      subject: user.id,
      expiresIn: this.options.jwtExpiresIn as jwt.SignOptions["expiresIn"],
    });
    return { user, token };
  }
}

function emailTaken(email: string): ConflictError {
  return new ConflictError("EMAIL_ALREADY_REGISTERED", `The email ${email} is already registered`);
}
