import type { RequestHandler } from "express";
import type { AuthContext, TokenVerifier } from "../../modules/auth/tokenIssuer.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Set by `authenticate` once the access token has been verified. */
      auth?: AuthContext;
    }
  }
}

// Stubs: not implemented yet (see tests/integration/auth.middleware.test.ts).
export function authenticate(_tokens: TokenVerifier): RequestHandler {
  return (_req, _res, next) => next();
}

export const requireAdmin: RequestHandler = (_req, _res, next) => next();
