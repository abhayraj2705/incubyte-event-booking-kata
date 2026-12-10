import type { Clock } from "../../src/shared/clock.js";

/** A clock frozen at a given instant, so time-based rules are deterministic in tests. */
export class FixedClock implements Clock {
  constructor(private current: Date) {}

  now(): Date {
    return new Date(this.current);
  }

  /** Moves the frozen time forward (or backward with a negative value). */
  advanceBy(ms: number): void {
    this.current = new Date(this.current.getTime() + ms);
  }
}

export const HOUR = 60 * 60 * 1000;
export const DAY = 24 * HOUR;
