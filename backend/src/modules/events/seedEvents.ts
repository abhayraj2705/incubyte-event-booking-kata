import type { Clock } from "../../shared/clock.js";
import { toCents } from "../../shared/money.js";
import type { EventCategory } from "./event.model.js";
import { DuplicateEventCodeError, type EventRepository } from "./event.repository.js";

export interface SeedEventsResult {
  /** Codes of the events this run created. */
  created: string[];
  /** Codes that already existed and were left unchanged. */
  skipped: string[];
}

interface DemoEvent {
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  /** When the event starts, relative to now. */
  startsAt(now: Date): Date;
  ticketPrice: number;
  seatsAvailable: number;
}

const HOUR = 60 * 60 * 1000;

/** `days` from now at a fixed UTC time of day, so reruns on the same day give the same dates. */
function inDays(days: number, utcHour: number, utcMinute = 0) {
  return (now: Date) => {
    const date = new Date(now);
    date.setUTCDate(date.getUTCDate() + days);
    date.setUTCHours(utcHour, utcMinute, 0, 0);
    return date;
  };
}

/** Two hours from now, rounded up to the next half hour. */
function startingSoon(now: Date): Date {
  const halfHour = HOUR / 2;
  return new Date(Math.ceil((now.getTime() + 2 * HOUR) / halfHour) * halfHour);
}

/** Demo data covering every category and seat state; fictional names and venues. */
const DEMO_EVENTS: DemoEvent[] = [
  { eventCode: "ROCK-NIGHT", name: "Rock Night Live", venue: "City Arena, Mumbai", category: "concert", startsAt: inDays(12, 14), ticketPrice: 1499, seatsAvailable: 240 },
  { eventCode: "JAZZ-STARS", name: "Jazz Under the Stars", venue: "Riverside Amphitheatre, Pune", category: "concert", startsAt: inDays(5, 14, 30), ticketPrice: 899, seatsAvailable: 6 },
  { eventCode: "AI-SUMMIT", name: "Cloud & AI Summit", venue: "Convention Centre, Bengaluru", category: "conference", startsAt: inDays(20, 3, 30), ticketPrice: 2499, seatsAvailable: 500 },
  { eventCode: "FRONTEND-DAY", name: "Frontend Dev Day", venue: "Hall B, Tech Park, Hyderabad", category: "conference", startsAt: startingSoon, ticketPrice: 499, seatsAvailable: 40 },
  { eventCode: "CUP-FINAL", name: "City Cup Final", venue: "National Stadium, Kolkata", category: "sports", startsAt: inDays(9, 13), ticketPrice: 799, seatsAvailable: 0 },
  { eventCode: "HALF-MARATHON", name: "Sunrise Half Marathon", venue: "Seafront Promenade, Mumbai", category: "sports", startsAt: inDays(30, 1), ticketPrice: 350, seatsAvailable: 1200 },
  { eventCode: "HAMLET", name: "Hamlet: A New Staging", venue: "Grand Theatre, Mumbai", category: "theatre", startsAt: inDays(15, 13, 30), ticketPrice: 1200, seatsAvailable: 80 },
  { eventCode: "IMPROV-NIGHT", name: "Improv Comedy Night", venue: "Studio Theatre, Chennai", category: "theatre", startsAt: inDays(3, 15), ticketPrice: 450, seatsAvailable: 3 },
];

/**
 * Creates a set of demo events dated relative to now, covering every category
 * and the interesting states: plenty of seats, few seats left, sold out, and
 * starting soon. Idempotent: an event whose code already exists is skipped.
 */
export async function seedEvents(deps: { events: EventRepository; clock: Clock }): Promise<SeedEventsResult> {
  const now = deps.clock.now();
  const result: SeedEventsResult = { created: [], skipped: [] };

  for (const { startsAt, ticketPrice, ...event } of DEMO_EVENTS) {
    try {
      await deps.events.create({ ...event, dateTime: startsAt(now), ticketPriceCents: toCents(ticketPrice) });
      result.created.push(event.eventCode);
    } catch (error) {
      if (!(error instanceof DuplicateEventCodeError)) throw error;
      result.skipped.push(event.eventCode);
    }
  }
  return result;
}
