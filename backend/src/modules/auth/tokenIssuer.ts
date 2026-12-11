import jwt from "jsonwebtoken";
import type { User } from "./user.repository.js";

/** Issues the access token a client sends as `Authorization: Bearer <token>`. */
export interface TokenIssuer {
  issue(user: User): string;
}

export class JwtTokenIssuer implements TokenIssuer {
  constructor(
    private readonly secret: string,
    private readonly expiresIn: string,
  ) {}

  /** The subject is the user id; the role claim lets middleware authorise admins without a DB lookup. */
  issue(user: User): string {
    return jwt.sign({ role: user.role }, this.secret, {
      subject: user.id,
      expiresIn: this.expiresIn as jwt.SignOptions["expiresIn"],
    });
  }
}
