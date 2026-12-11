import mongoose, { Types } from "mongoose";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { asAdmin, asUser } from "../helpers/auth.js";
import { DAY, FixedClock } from "../helpers/fixedClock.js";

/*
 * These tests fire many booking requests at the same time. Whatever order the
 * requests interleave in, seats must never be oversold: the assertions are
 * invariants, so they are deterministic whenever the implementation is correct.
 */

const NOW = new Date("2030-01-01T12:00:00.000Z");

const events = () => mongoose.connection.collection("events");
const bookings = () => mongoose.connection.collection("bookings");

describe("concurrent bookings", () => {
  const app = createApp({ clock: new FixedClock(NOW) });

  async function createEvent(seatsAvailable: number): Promise<string> {
    const response = await request(app)
      .post("/api/events")
      .set(asAdmin())
      .send({
        eventCode: "HOT-TICKET",
        name: "Hot Ticket",
        venue: "Arena Hall",
        category: "concert",
        dateTime: new Date(NOW.getTime() + DAY).toISOString(),
        ticketPrice: 10,
        seatsAvailable,
      })
      .expect(201);
    return response.body.id;
  }

  /** Sends `count` booking requests at once, each from a different user. */
  function bookAtOnce(eventId: string, count: number, tickets: number) {
    return Promise.all(
      Array.from({ length: count }, () =>
        request(app).post(`/api/events/${eventId}/book`).set(asUser()).send({ tickets }),
      ),
    );
  }

  async function seatsOf(eventId: string): Promise<number> {
    const event = await events().findOne({ _id: new Types.ObjectId(eventId) });
    return event!.seatsAvailable;
  }

  it("sells the last seat exactly once when 20 users try to book it at the same time", async () => {
    const eventId = await createEvent(1);

    const responses = await bookAtOnce(eventId, 20, 1);

    const statuses = responses.map((response) => response.status);
    expect(statuses.filter((status) => status === 201)).toHaveLength(1);
    expect(statuses.filter((status) => status === 400)).toHaveLength(19);
    expect(await seatsOf(eventId)).toBe(0);
    expect(await bookings().countDocuments()).toBe(1);
  });

  it("never sells more seats than exist when many multi-ticket bookings race", async () => {
    const eventId = await createEvent(10);

    const responses = await bookAtOnce(eventId, 12, 3);

    const confirmed = responses.filter((response) => response.status === 201);
    // 10 seats fit three bookings of 3 tickets; one seat must remain unsold.
    expect(confirmed).toHaveLength(3);
    expect(await seatsOf(eventId)).toBe(1);
    expect(await bookings().countDocuments()).toBe(3);
    const ticketsSold = (await bookings().find().toArray()).reduce((sum, booking) => sum + booking.tickets, 0);
    expect(ticketsSold).toBe(9);
  });
});
