import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { asAdmin, asUser } from "../helpers/auth.js";

const EVENTS_URL = "/api/events";

const validEvent = {
  eventCode: "EVT001",
  name: "Rock Night",
  venue: "Arena Hall",
  category: "concert",
  dateTime: "2030-06-15T19:30:00.000Z",
  ticketPrice: 49.99,
  seatsAvailable: 200,
};

const eventsCollection = () => mongoose.connection.collection("events");

describe("POST /api/events", () => {
  const app = createApp();

  describe("as an admin with valid data", () => {
    it("creates the event and responds 201 with it", async () => {
      const response = await request(app).post(EVENTS_URL).set(asAdmin()).send(validEvent);

      expect(response.status).toBe(201);
      expect(response.body).toEqual({ id: expect.any(String), ...validEvent });
      expect(await eventsCollection().countDocuments()).toBe(1);
    });

    it("normalises the event code to trimmed upper case", async () => {
      const response = await request(app)
        .post(EVENTS_URL)
        .set(asAdmin())
        .send({ ...validEvent, eventCode: "  evt-042 " });

      expect(response.status).toBe(201);
      expect(response.body.eventCode).toBe("EVT-042");
    });

    it("accepts every supported category", async () => {
      for (const [index, category] of ["concert", "conference", "sports", "theatre"].entries()) {
        const response = await request(app)
          .post(EVENTS_URL)
          .set(asAdmin())
          .send({ ...validEvent, eventCode: `CAT${index}`, category });

        expect(response.status).toBe(201);
      }
    });

    it("accepts a free event with no seats yet (both zero)", async () => {
      const response = await request(app)
        .post(EVENTS_URL)
        .set(asAdmin())
        .send({ ...validEvent, ticketPrice: 0, seatsAvailable: 0 });

      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({ ticketPrice: 0, seatsAvailable: 0 });
    });
  });

  describe("unique event code", () => {
    it("rejects a duplicate code with 409 and a clear error", async () => {
      await request(app).post(EVENTS_URL).set(asAdmin()).send(validEvent).expect(201);

      const response = await request(app)
        .post(EVENTS_URL)
        .set(asAdmin())
        .send({ ...validEvent, name: "Another Event" });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        error: { code: "DUPLICATE_EVENT_CODE", message: "An event with code EVT001 already exists" },
      });
      expect(await eventsCollection().countDocuments()).toBe(1);
    });

    it("treats codes that differ only in case or spacing as duplicates", async () => {
      await request(app).post(EVENTS_URL).set(asAdmin()).send(validEvent).expect(201);

      const response = await request(app)
        .post(EVENTS_URL)
        .set(asAdmin())
        .send({ ...validEvent, eventCode: " evt001 " });

      expect(response.status).toBe(409);
    });
  });

  describe("access control", () => {
    it("requires authentication (401)", async () => {
      const response = await request(app).post(EVENTS_URL).send(validEvent);

      expect(response.status).toBe(401);
      expect(await eventsCollection().countDocuments()).toBe(0);
    });

    it("forbids normal users (403)", async () => {
      const response = await request(app).post(EVENTS_URL).set(asUser()).send(validEvent);

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe("ADMIN_ONLY");
      expect(await eventsCollection().countDocuments()).toBe(0);
    });
  });

  describe("validation", () => {
    const { eventCode: _code, ...withoutCode } = validEvent;
    const { seatsAvailable: _seats, ...withoutSeats } = validEvent;

    const invalidEvents: Array<[string, Record<string, unknown>]> = [
      ["the event code is missing", withoutCode],
      ["the event code has invalid characters", { ...validEvent, eventCode: "EVT 001!" }],
      ["the name is blank", { ...validEvent, name: "  " }],
      ["the venue is blank", { ...validEvent, venue: "" }],
      ["the category is not supported", { ...validEvent, category: "opera" }],
      ["the date is not a valid date-time", { ...validEvent, dateTime: "next friday" }],
      ["the ticket price is negative", { ...validEvent, ticketPrice: -1 }],
      ["the ticket price has more than 2 decimals", { ...validEvent, ticketPrice: 10.555 }],
      ["the ticket price is a string", { ...validEvent, ticketPrice: "49.99" }],
      ["the seats are negative", { ...validEvent, seatsAvailable: -5 }],
      ["the seats are not a whole number", { ...validEvent, seatsAvailable: 2.5 }],
      ["the seats are missing", withoutSeats],
    ];

    it.each(invalidEvents)("responds 400 when %s and creates nothing", async (_case, body) => {
      const response = await request(app).post(EVENTS_URL).set(asAdmin()).send(body);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
      expect(await eventsCollection().countDocuments()).toBe(0);
    });
  });
});
