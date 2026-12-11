import mongoose, { Types } from "mongoose";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { asAdmin, bearer, tokenFor } from "../helpers/auth.js";
import { DAY, FixedClock } from "../helpers/fixedClock.js";

const NOW = new Date("2030-01-01T12:00:00.000Z");
const at = (ms: number) => new Date(NOW.getTime() + ms).toISOString();

const events = () => mongoose.connection.collection("events");
const bookings = () => mongoose.connection.collection("bookings");

describe("POST /api/events/:id/book", () => {
  const app = createApp({ clock: new FixedClock(NOW) });
  const userId = new Types.ObjectId().toString();
  const asBooker = () => bearer(tokenFor("user", userId));

  async function createEvent(overrides: Record<string, unknown> = {}): Promise<string> {
    const response = await request(app)
      .post("/api/events")
      .set(asAdmin())
      .send({
        eventCode: "EVT001",
        name: "Rock Night",
        venue: "Arena Hall",
        category: "concert",
        dateTime: at(DAY),
        ticketPrice: 49.99,
        seatsAvailable: 10,
        ...overrides,
      })
      .expect(201);
    return response.body.id;
  }

  const book = (eventId: string, body: unknown) =>
    request(app).post(`/api/events/${eventId}/book`).set(asBooker()).send(body as object);

  async function seatsOf(eventId: string): Promise<number> {
    const event = await events().findOne({ _id: new Types.ObjectId(eventId) });
    return event!.seatsAvailable;
  }

  describe("a valid booking", () => {
    it("responds 201 with the booking", async () => {
      const eventId = await createEvent();

      const response = await book(eventId, { tickets: 3 });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        id: expect.any(String),
        eventId,
        tickets: 3,
        totalPrice: 149.97,
        bookedAt: NOW.toISOString(),
        status: "confirmed",
      });
    });

    it("decreases the seats available by the number of tickets", async () => {
      const eventId = await createEvent({ seatsAvailable: 10 });

      await book(eventId, { tickets: 3 }).expect(201);

      expect(await seatsOf(eventId)).toBe(7);
    });

    it("stores the booking with user, event, tickets, total, booking time and status", async () => {
      const eventId = await createEvent();

      await book(eventId, { tickets: 2 }).expect(201);

      const stored = await bookings().findOne({});
      expect(stored).toMatchObject({
        user: new Types.ObjectId(userId),
        event: new Types.ObjectId(eventId),
        tickets: 2,
        totalPriceCents: 9998,
        bookedAt: NOW,
        status: "confirmed",
      });
    });

    it("allows booking exactly the remaining seats, leaving zero", async () => {
      const eventId = await createEvent({ seatsAvailable: 4 });

      const response = await book(eventId, { tickets: 4 });

      expect(response.status).toBe(201);
      expect(await seatsOf(eventId)).toBe(0);
    });

    it("keeps the booked total when the ticket price changes afterwards", async () => {
      const eventId = await createEvent({ ticketPrice: 20 });
      await book(eventId, { tickets: 2 }).expect(201);

      await request(app).put(`/api/events/${eventId}`).set(asAdmin()).send({ ticketPrice: 35 }).expect(200);

      const stored = await bookings().findOne({});
      expect(stored?.totalPriceCents).toBe(4000);
    });
  });

  describe("invalid ticket counts are rejected and leave seats unchanged", () => {
    const invalidBodies: Array<[string, unknown]> = [
      ["zero tickets", { tickets: 0 }],
      ["a negative number", { tickets: -1 }],
      ["a fraction", { tickets: 2.5 }],
      ["a numeric string", { tickets: "2" }],
      ["a missing tickets field", {}],
      ["null", { tickets: null }],
    ];

    it.each(invalidBodies)("%s -> 400 INVALID_TICKET_COUNT", async (_case, body) => {
      const eventId = await createEvent({ seatsAvailable: 10 });

      const response = await book(eventId, body);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: { code: "INVALID_TICKET_COUNT", message: "Tickets must be a whole number of at least 1" },
      });
      expect(await seatsOf(eventId)).toBe(10);
      expect(await bookings().countDocuments()).toBe(0);
    });
  });

  describe("business rules", () => {
    it("rejects more tickets than the seats available", async () => {
      const eventId = await createEvent({ seatsAvailable: 2 });

      const response = await book(eventId, { tickets: 3 });

      expect(response.status).toBe(400);
      expect(response.body.error).toEqual({ code: "INSUFFICIENT_SEATS", message: "Only 2 seats are available" });
      expect(await seatsOf(eventId)).toBe(2);
      expect(await bookings().countDocuments()).toBe(0);
    });

    it("rejects booking a sold-out event", async () => {
      const eventId = await createEvent({ seatsAvailable: 0 });

      const response = await book(eventId, { tickets: 1 });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("EVENT_SOLD_OUT");
      expect(await bookings().countDocuments()).toBe(0);
    });

    it.each([
      ["has already happened", -DAY],
      ["starts exactly now", 0],
    ])("rejects an event that %s and leaves seats unchanged", async (_case, offset) => {
      const eventId = await createEvent({ dateTime: at(offset), seatsAvailable: 10 });

      const response = await book(eventId, { tickets: 1 });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("EVENT_ALREADY_STARTED");
      expect(await seatsOf(eventId)).toBe(10);
      expect(await bookings().countDocuments()).toBe(0);
    });
  });

  describe("unknown or malformed event ids", () => {
    it("responds 404 EVENT_NOT_FOUND for an event that does not exist", async () => {
      const response = await book(new Types.ObjectId().toString(), { tickets: 1 });

      expect(response.status).toBe(404);
      expect(response.body).toMatchObject({ error: { code: "EVENT_NOT_FOUND" } });
    });

    it("responds 400 INVALID_ID for a malformed id", async () => {
      const response = await book("not-an-id", { tickets: 1 });

      expect(response.status).toBe(400);
      expect(response.body).toMatchObject({ error: { code: "INVALID_ID" } });
    });
  });

  it("requires authentication (401) and books nothing", async () => {
    const eventId = await createEvent();

    const response = await request(app).post(`/api/events/${eventId}/book`).send({ tickets: 1 });

    expect(response.status).toBe(401);
    expect(await seatsOf(eventId)).toBe(10);
  });
});
