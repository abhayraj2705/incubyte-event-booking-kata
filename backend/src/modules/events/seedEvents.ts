import type { Clock } from "../../shared/clock.js";
import type { EventRepository } from "./event.repository.js";

export interface SeedEventsResult {
  /** Codes of the events this run created. */
  created: string[];
  /** Codes that already existed and were left unchanged. */
  skipped: string[];
}

/**
 * Creates a set of demo events dated relative to now, covering every category
 * and the interesting states: plenty of seats, few seats left, sold out, and
 * starting soon. Idempotent: an event whose code already exists is skipped.
 */
export async function seedEvents(_deps: { events: EventRepository; clock: Clock }): Promise<SeedEventsResult> {
  return { created: [], skipped: [] };
}
