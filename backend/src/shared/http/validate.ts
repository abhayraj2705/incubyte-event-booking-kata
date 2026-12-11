import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ValidationError } from "../errors/AppError.js";

/**
 * Validates and normalises `req.body` with a zod schema before the controller runs.
 * Unknown fields are stripped, so clients cannot smuggle in values such as `role`.
 */
export function validateBody(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issue = result.error.issues[0];
      const field = issue?.path.join(".");
      throw new ValidationError(field ? `${field}: ${issue?.message}` : (issue?.message ?? "Invalid request"));
    }
    req.body = result.data;
    next();
  };
}
