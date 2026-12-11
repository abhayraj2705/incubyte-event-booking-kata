import type { RequestHandler } from "express";
import {
  InvalidTokenError,
  type AuthContext,
  type TokenVerifier,
} from "../../modules/auth/tokenIssuer.js";
import { ForbiddenError, UnauthorizedError } from "../errors/AppError.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Set by `authenticate` once the access token has been verified. */
      auth?: AuthContext;
    }
  }
}

const BEARER_PREFIX = "Bearer ";

/**
 * Requires a valid `Authorization: Bearer <token>` header and records who the
 * caller is on `req.auth`. Every event and booking route sits behind this.
 */
export function authenticate(tokens: TokenVerifier): RequestHandler {
  return (req, _res, next) => {
    const header = req.headers.authorization;
    if (!header?.startsWith(BEARER_PREFIX)) {
      throw new UnauthorizedError("AUTH_REQUIRED", "Authentication required: send a Bearer token");
    }

    try {
      req.auth = tokens.verify(header.slice(BEARER_PREFIX.length).trim());
    } catch (error) {
      if (error instanceof InvalidTokenError) {
        throw new UnauthorizedError("INVALID_TOKEN", "The access token is invalid or has expired");
      }
      throw error;
    }
    next();
  };
}

/**
 * Allows only admins. Must run after `authenticate`, so an anonymous caller
 * gets 401 (who are you?) rather than 403 (you may not).
 */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.auth?.role !== "admin") {
    throw new ForbiddenError("ADMIN_ONLY", "Only admins can perform this action");
  }
  next();
};
