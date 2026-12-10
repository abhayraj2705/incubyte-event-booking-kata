/**
 * Source of the current time.
 *
 * Business rules such as "an event that has started cannot be booked" depend on
 * "now". Injecting a Clock instead of calling `new Date()` keeps those rules
 * deterministic in tests (see tests/helpers/fixedClock.ts).
 */
export interface Clock {
  now(): Date;
}

export const systemClock: Clock = {
  now: () => new Date(),
};
