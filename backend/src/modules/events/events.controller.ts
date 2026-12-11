import type { RequestHandler } from "express";
import { fromCents } from "../../shared/money.js";
import type { Event } from "./event.repository.js";
import type { CreateEventInput } from "./events.schemas.js";
import type { EventsService } from "./events.service.js";

/** Shape of an event in API responses: prices in currency units, dates as ISO strings. */
export function toEventResponse(event: Event) {
  return {
    id: event.id,
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    dateTime: event.dateTime.toISOString(),
    ticketPrice: fromCents(event.ticketPriceCents),
    seatsAvailable: event.seatsAvailable,
  };
}

export class EventsController {
  constructor(private readonly events: EventsService) {}

  create: RequestHandler = async (req, res) => {
    const event = await this.events.create(req.body as CreateEventInput);
    res.status(201).json(toEventResponse(event));
  };

  listUpcoming: RequestHandler = async (_req, res) => {
    const events = await this.events.listUpcoming();
    res.status(200).json(events.map(toEventResponse));
  };
}
