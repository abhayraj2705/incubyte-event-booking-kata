import type { RequestHandler } from "express";
import type { ZodType, z } from "zod";
import { BadRequestError, ValidationError } from "../errors/AppError.js";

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

/**
 * Rejects route ids that are not valid MongoDB ObjectIds with 400 INVALID_ID,
 * so a malformed URL never reaches the database or causes a 500.
 */
export function validateIdParam(param = "id"): RequestHandler {
  return (req, _res, next) => {
    if (!isObjectId(req.params[param])) {
      throw new BadRequestError("INVALID_ID", `"${req.params[param]}" is not a valid id`);
    }
    next();
  };
}

function isObjectId(value: unknown): value is string {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
}
