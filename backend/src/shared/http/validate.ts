import type { RequestHandler } from "express";
import type { ZodType, z } from "zod";
import { ValidationError } from "../errors/AppError.js";

/**
 * Validates `data` against a zod schema and returns the parsed (normalised) value,
 * or throws a ValidationError naming the first offending field.
 */
export function parseOrThrow<S extends ZodType>(schema: S, data: unknown): z.infer<S> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const issue = result.error.issues[0];
    const field = issue?.path.join(".");
    throw new ValidationError(field ? `${field}: ${issue?.message}` : (issue?.message ?? "Invalid request"));
  }
  return result.data;
}

/**
 * Validates and normalises `req.body` with a zod schema before the controller runs.
 * Unknown fields are stripped, so clients cannot smuggle in values such as `role`.
 */
export function validateBody(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    req.body = parseOrThrow(schema, req.body);
    next();
  };
}
