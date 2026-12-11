/**
 * Base class for every expected (business or client) error.
 *
 * Services throw these instead of building HTTP responses, so business logic
 * stays independent of Express. The error-handling middleware turns them into
 * `{ error: { code, message } }` with the matching HTTP status.
 */
export abstract class AppError extends Error {
  abstract readonly httpStatus: number;

  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

/** The request is malformed or breaks an input rule (400). */
export class ValidationError extends AppError {
  readonly httpStatus = 400;

  constructor(message: string) {
    super("VALIDATION_ERROR", message);
  }
}

/** The request conflicts with existing data, e.g. a duplicate unique value (409). */
export class ConflictError extends AppError {
  readonly httpStatus = 409;
}

/** The caller is not authenticated or their credentials are wrong (401). */
export class UnauthorizedError extends AppError {
  readonly httpStatus = 401;
}

/** The caller is authenticated but not allowed to do this (403). */
export class ForbiddenError extends AppError {
  readonly httpStatus = 403;
}

/** The request is malformed in a way that has its own error code (400). */
export class BadRequestError extends AppError {
  readonly httpStatus = 400;
}

/** The requested resource does not exist (404). */
export class NotFoundError extends AppError {
  readonly httpStatus = 404;
}

/** A valid request that breaks a business rule, e.g. booking a sold-out event (400). */
export class BusinessRuleError extends AppError {
  readonly httpStatus = 400;
}
