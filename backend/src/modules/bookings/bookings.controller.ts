import type { RequestHandler } from "express";
import { fromCents } from "../../shared/money.js";
import { toEventResponse } from "../events/events.controller.js";
import type { Booking, BookingWithEvent } from "./booking.repository.js";
import type { BookingsService } from "./bookings.service.js";

/** Shape of a booking in API responses: total in currency units, dates as ISO strings. */
export function toBookingResponse(booking: Booking) {
  return {
    id: booking.id,
    eventId: booking.eventId,
    tickets: booking.tickets,
    totalPrice: fromCents(booking.totalPriceCents),
    bookedAt: booking.bookedAt.toISOString(),
    status: booking.status,
    ...(booking.cancelledAt && { cancelledAt: booking.cancelledAt.toISOString() }),
  };
}

/** A booking with its event, as shown on the "My Bookings" page. */
export function toBookingWithEventResponse(booking: BookingWithEvent) {
  return { ...toBookingResponse(booking), event: booking.event ? toEventResponse(booking.event) : null };
}

export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  book: RequestHandler<{ id: string }> = async (req, res) => {
    // The raw value goes to the domain, which owns the ticket-count rule.
    const tickets: unknown = (req.body as { tickets?: unknown } | undefined)?.tickets;
    const booking = await this.bookings.book(req.auth!.userId, req.params.id, tickets);
    res.status(201).json(toBookingResponse(booking));
  };

  cancel: RequestHandler<{ id: string }> = async (req, res) => {
    const booking = await this.bookings.cancel(req.auth!.userId, req.params.id);
    res.status(200).json(toBookingResponse(booking));
  };

  listMine: RequestHandler = async (req, res) => {
    const bookings = await this.bookings.listForUser(req.auth!.userId);
    res.status(200).json(bookings.map(toBookingWithEventResponse));
  };
}
