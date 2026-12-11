import mongoose, { Types } from "mongoose";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { asAdmin, bearer, tokenFor } from "../helpers/auth.js";
import { DAY, FixedClock, HOUR } from "../helpers/fixedClock.js";

const NOW = new Date("2030-01-01T12:00:00.000Z");

const events = () => mongoose.connection.collection("events");
const bookings = () => mongoose.connection.collection("bookings");

describe("POST /api/bookings/:id/cancel", () => {
  let clock: FixedClock;
  let app: ReturnType<typeof createApp>;
  const owner = new Types.ObjectId().toString();
  const asOwner = () => bearer(tokenFor("user", owner));

  beforeEach(() => {
    clock = new FixedClock(NOW);
    app = createApp({ clock });
  });

  /** Creates an event with 10 seats and books 3 of them as the owner. */
  async function bookThreeSeats(startsIn = DAY): Promise<{ eventId: string; bookingId: string }> {
    const event = await request(app)
      .post("/api/events")
      .set(asAdmin())
      .send({
        eventCode: "EVT001",
        name: "Rock Night",
        venue: "Arena Hall",
        category: "concert",
        dateTime: new Date(NOW.getTime() + startsIn).toISOString(),
        ticketPrice: 20,
        seatsAvailable: 10,
      })
      .expect(201);
    const booking = await request(app)
      .post(`/api/events/${event.body.id}/book`)
      .set(asOwner())
      .send({ tickets: 3 })
      .expect(201);
    return { eventId: event.body.id, bookingId: booking.body.id };
  }

  const cancel = (bookingId: string, auth = asOwner()) =>
    request(app).post(`/api/bookings/${bookingId}/cancel`).set(auth);

  async function seatsOf(eventId: string): Promise<number> {
    return (await events().findOne({ _id: new Types.ObjectId(eventId) }))!.seatsAvailable;
  }

  async function statusOf(bookingId: string): Promise<string> {
    return (await bookings().findOne({ _id: new Types.ObjectId(bookingId) }))!.status;
  }

  describe("by the owner before the event starts", () => {
    it("responds 200 with the booking marked as cancelled", async () => {
      const { eventId, bookingId } = await bookThreeSeats();
      clock.advanceBy(HOUR);

      const response = await cancel(bookingId);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        id: bookingId,
        eventId,
        tickets: 3,
        totalPrice: 60,
        bookedAt: NOW.toISOString(),
        status: "cancelled",
        cancelledAt: new Date(NOW.getTime() + HOUR).toISOString(),
      });
    });

    it("returns the tickets to the seats available and stores the new status", async () => {
      const { eventId, bookingId } = await bookThreeSeats();
      expect(await seatsOf(eventId)).toBe(7);

      await cancel(bookingId).expect(200);

      expect(await seatsOf(eventId)).toBe(10);
      expect(await statusOf(bookingId)).toBe("cancelled");
    });

    it("shows the booking as cancelled in My Bookings", async () => {
      const { bookingId } = await bookThreeSeats();

      await cancel(bookingId).expect(200);
      const mine = await request(app).get("/api/bookings/me").set(asOwner());

      expect(mine.body).toHaveLength(1);
      expect(mine.body[0]).toMatchObject({ id: bookingId, status: "cancelled" });
    });
  });

  describe("rules", () => {
    it("forbids another user with 403 and changes nothing", async () => {
      const { eventId, bookingId } = await bookThreeSeats();

      const response = await cancel(bookingId, bearer(tokenFor("user")));

      expect(response.status).toBe(403);
      expect(response.body).toMatchObject({ error: { code: "NOT_BOOKING_OWNER" } });
      expect(await statusOf(bookingId)).toBe("confirmed");
      expect(await seatsOf(eventId)).toBe(7);
    });

    it("rejects a second cancellation and returns the seats only once", async () => {
      const { eventId, bookingId } = await bookThreeSeats();
      await cancel(bookingId).expect(200);

      const response = await cancel(bookingId);

      expect(response.status).toBe(400);
      expect(response.body).toMatchObject({ error: { code: "BOOKING_ALREADY_CANCELLED" } });
      expect(await seatsOf(eventId)).toBe(10);
    });

    it.each([
      ["once the event has started", 2 * HOUR],
      ["at the exact start time", HOUR],
    ])("rejects cancelling %s and changes nothing", async (_case, elapsed) => {
      const { eventId, bookingId } = await bookThreeSeats(HOUR);
      clock.advanceBy(elapsed);

      const response = await cancel(bookingId);

      expect(response.status).toBe(400);
      expect(response.body).toMatchObject({ error: { code: "EVENT_ALREADY_STARTED" } });
      expect(await statusOf(bookingId)).toBe("confirmed");
      expect(await seatsOf(eventId)).toBe(7);
    });
  });

  describe("unknown or malformed booking ids", () => {
    it("responds 404 BOOKING_NOT_FOUND for a booking that does not exist", async () => {
      const response = await cancel(new Types.ObjectId().toString());

      expect(response.status).toBe(404);
      expect(response.body).toMatchObject({ error: { code: "BOOKING_NOT_FOUND" } });
    });

    it("responds 400 INVALID_ID for a malformed id", async () => {
      const response = await cancel("nope");

      expect(response.status).toBe(400);
      expect(response.body).toMatchObject({ error: { code: "INVALID_ID" } });
    });
  });

  it("requires authentication (401) and changes nothing", async () => {
    const { bookingId } = await bookThreeSeats();

    const response = await request(app).post(`/api/bookings/${bookingId}/cancel`);

    expect(response.status).toBe(401);
    expect(await statusOf(bookingId)).toBe("confirmed");
  });
});
