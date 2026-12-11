import type { ErrorRequestHandler } from "express";
import { AppError } from "../errors/AppError.js";

/**
 * Last middleware in the chain: converts thrown errors into the API's single
 * error format. Unknown errors become a generic 500 so internals never leak.
 */
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.httpStatus).json({ error: { code: error.code, message: error.message } });
    return;
  }

  console.error(error);
  res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Something went wrong" } });
};
