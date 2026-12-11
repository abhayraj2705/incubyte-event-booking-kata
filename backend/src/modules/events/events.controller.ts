import type { RequestHandler } from "express";
import { fromCents } from "../../shared/money.js";
import type { Event } from "./event.repository.js";
import { parseOrThrow } from "../../shared/http/validate.js";
import {
  searchEventsSchema,
  type AddSeatsInput,
  type CreateEventInput,
  type UpdateEventInput,
} from "./events.schemas.js";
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

  update: RequestHandler<{ id: string }> = async (req, res) => {
    const event = await this.events.update(req.params.id, req.body as UpdateEventInput);
    res.status(200).json(toEventResponse(event));
  };

  addSeats: RequestHandler<{ id: string }> = async (req, res) => {
    const event = await this.events.addSeats(req.params.id, req.body as AddSeatsInput);
    res.status(200).json(toEventResponse(event));
  };

  delete: RequestHandler<{ id: string }> = async (req, res) => {
    await this.events.delete(req.params.id);
    res.status(204).end();
  };

  search: RequestHandler = async (req, res) => {
    // Express 5 makes req.query read-only, so the parsed query is used directly.
    const events = await this.events.search(parseOrThrow(searchEventsSchema, req.query));
    res.status(200).json(events.map(toEventResponse));
  };

  listUpcoming: RequestHandler = async (_req, res) => {
    const events = await this.events.listUpcoming();
    res.status(200).json(events.map(toEventResponse));
  };
}
