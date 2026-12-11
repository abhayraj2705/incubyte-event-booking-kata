import { ConflictError, NotFoundError } from "../../shared/errors/AppError.js";

/** Shared by every use case that looks an event up by id. */
export function eventNotFound(id: string): NotFoundError {
  return new NotFoundError("EVENT_NOT_FOUND", `No event found with id ${id}`);
}

export function duplicateEventCode(eventCode: string): ConflictError {
  return new ConflictError("DUPLICATE_EVENT_CODE", `An event with code ${eventCode} already exists`);
}
