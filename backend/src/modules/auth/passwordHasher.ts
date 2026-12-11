import bcrypt from "bcryptjs";

/** Turns plain-text passwords into one-way hashes, so the algorithm can change in one place. */
export interface PasswordHasher {
  hash(plain: string): Promise<string>;
}

export class BcryptPasswordHasher implements PasswordHasher {
  /** 10 rounds is bcrypt's common default: slow enough for attackers, fast enough for tests. */
  constructor(private readonly rounds = 10) {}

  hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, this.rounds);
  }
}
