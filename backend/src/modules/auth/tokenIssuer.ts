import jwt from "jsonwebtoken";
import { USER_ROLES, type UserRole } from "./user.model.js";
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

const JWT_ALGORITHM = "HS256";

export class JwtTokenIssuer implements TokenIssuer, TokenVerifier {
  constructor(
    private readonly secret: string,
    private readonly expiresIn: string,
  ) {}

  /** The subject is the user id; the role claim lets middleware authorise admins without a DB lookup. */
  issue(user: User): string {
    return jwt.sign({ role: user.role }, this.secret, {
      algorithm: JWT_ALGORITHM,
      subject: user.id,
      expiresIn: this.expiresIn as jwt.SignOptions["expiresIn"],
    });
  }

  /**
   * Verifies the signature and expiry, then checks the claims this app relies on.
   * Throws InvalidTokenError for any token it cannot fully trust.
   */
  verify(token: string): AuthContext {
    let payload: string | jwt.JwtPayload;
    try {
      // Pin the algorithm we sign with, so tokens using any other algorithm are rejected.
      payload = jwt.verify(token, this.secret, { algorithms: [JWT_ALGORITHM] });
    } catch {
      throw new InvalidTokenError();
    }
    if (typeof payload === "string" || !payload.sub || !isUserRole(payload.role)) {
      throw new InvalidTokenError();
    }
    return { userId: payload.sub, role: payload.role };
  }
}

/** The token is malformed, forged, expired or missing required claims. */
export class InvalidTokenError extends Error {}

function isUserRole(value: unknown): value is UserRole {
  return USER_ROLES.includes(value as UserRole);
}
