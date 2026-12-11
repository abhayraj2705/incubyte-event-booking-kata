import jwt from "jsonwebtoken";
import type { UserRole } from "./user.model.js";
import type { User } from "./user.repository.js";

/** Who is making a request, as proven by their access token. */
export interface AuthContext {
  userId: string;
  role: UserRole;
}

/** Issues the access token a client sends as `Authorization: Bearer <token>`. */
export interface TokenIssuer {
  issue(user: User): string;
}

/** Checks an access token and returns who it belongs to. */
export interface TokenVerifier {
  verify(token: string): AuthContext;
}

export class JwtTokenIssuer implements TokenIssuer, TokenVerifier {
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

  verify(_token: string): AuthContext {
    throw new Error("Not implemented");
  }
}
