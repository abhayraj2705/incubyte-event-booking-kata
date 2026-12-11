import mongoose, { Types } from "mongoose";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { asAdmin, asUser } from "../helpers/auth.js";

const baseEvent = {
  eventCode: "EVT001",
  name: "Rock Night",
  venue: "Arena Hall",
  category: "concert",
  dateTime: "2030-06-15T19:30:00.000Z",
  ticketPrice: 49.99,
  seatsAvailable: 200,
};

const eventsCollection = () => mongoose.connection.collection("events");
const missingId = () => new Types.ObjectId().toString();

describe("updating and deleting events", () => {
  const app = createApp();

  async function createEvent(overrides: Record<string, unknown> = {}) {
    const response = await request(app)
      .post("/api/events")
      .set(asAdmin())
      .send({ ...baseEvent, ...overrides })
      .expect(201);
    return response.body as typeof baseEvent & { id: string };
  }

  describe("PUT /api/events/:id", () => {
    it("updates the given fields and responds 200 with the whole event", async () => {
      const event = await createEvent();

      const response = await request(app)
        .put(`/api/events/${event.id}`)
        .set(asAdmin())
        .send({ name: "Rock Night Reloaded", ticketPrice: 59.5, venue: "Open Air Stage" });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        ...event,
        name: "Rock Night Reloaded",
        ticketPrice: 59.5,
        venue: "Open Air Stage",
      });
    });

    it("persists the change", async () => {
      const event = await createEvent();

      await request(app).put(`/api/events/${event.id}`).set(asAdmin()).send({ category: "theatre" }).expect(200);

      const stored = await eventsCollection().findOne({ _id: new Types.ObjectId(event.id) });
      expect(stored?.category).toBe("theatre");
    });

    it("allows an update that keeps the event's own code", async () => {
      const event = await createEvent();

      const response = await request(app)
        .put(`/api/events/${event.id}`)
        .set(asAdmin())
        .send({ eventCode: "evt001", name: "Renamed" });

      expect(response.status).toBe(200);
      expect(response.body.eventCode).toBe("EVT001");
    });

    it("allows changing the code to a new, unused code", async () => {
      const event = await createEvent();

      const response = await request(app).put(`/api/events/${event.id}`).set(asAdmin()).send({ eventCode: "evt-new" });

      expect(response.status).toBe(200);
      expect(response.body.eventCode).toBe("EVT-NEW");
    });

    it("rejects changing the code to another event's code with 409 and leaves the event unchanged", async () => {
      await createEvent({ eventCode: "TAKEN" });
      const event = await createEvent();

      const response = await request(app)
        .put(`/api/events/${event.id}`)
        .set(asAdmin())
        .send({ eventCode: "taken", name: "Should not be saved" });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        error: { code: "DUPLICATE_EVENT_CODE", message: "An event with code TAKEN already exists" },
      });
      const stored = await eventsCollection().findOne({ _id: new Types.ObjectId(event.id) });
      expect(stored).toMatchObject({ eventCode: "EVT001", name: "Rock Night" });
    });

    it("responds 404 EVENT_NOT_FOUND for an id that does not exist", async () => {
      const response = await request(app).put(`/api/events/${missingId()}`).set(asAdmin()).send({ name: "X" });

      expect(response.status).toBe(404);
      expect(response.body).toMatchObject({ error: { code: "EVENT_NOT_FOUND" } });
    });

    it("responds 400 INVALID_ID for a malformed id instead of failing", async () => {
      const response = await request(app).put("/api/events/not-an-id").set(asAdmin()).send({ name: "X" });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("INVALID_ID");
    });

    const invalidUpdates: Array<[string, Record<string, unknown>]> = [
      ["the body is empty", {}],
      ["it tries to set seats directly (seats change only via bookings and add-seats)", { seatsAvailable: 500 }],
      ["the category is not supported", { category: "opera" }],
      ["the ticket price is negative", { ticketPrice: -10 }],
      ["the name is blank", { name: " " }],
      ["the date is invalid", { dateTime: "tomorrow-ish" }],
    ];

    it.each(invalidUpdates)("responds 400 when %s and changes nothing", async (_case, body) => {
      const event = await createEvent();

      const response = await request(app).put(`/api/events/${event.id}`).set(asAdmin()).send(body);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
      const stored = await eventsCollection().findOne({ _id: new Types.ObjectId(event.id) });
      expect(stored).toMatchObject({ name: "Rock Night", category: "concert", seatsAvailable: 200 });
    });

    it("forbids normal users (403) and requires authentication (401)", async () => {
      const event = await createEvent();

      const asNormalUser = await request(app).put(`/api/events/${event.id}`).set(asUser()).send({ name: "X" });
      const anonymous = await request(app).put(`/api/events/${event.id}`).send({ name: "X" });

      expect(asNormalUser.status).toBe(403);
      expect(anonymous.status).toBe(401);
      const stored = await eventsCollection().findOne({ _id: new Types.ObjectId(event.id) });
      expect(stored?.name).toBe("Rock Night");
    });
  });

  describe("DELETE /api/events/:id", () => {
    it("deletes the event and responds 204", async () => {
      const event = await createEvent();

      const response = await request(app).delete(`/api/events/${event.id}`).set(asAdmin());

      expect(response.status).toBe(204);
      expect(await eventsCollection().countDocuments()).toBe(0);
    });

    it("frees the event code for reuse", async () => {
      const event = await createEvent();
      await request(app).delete(`/api/events/${event.id}`).set(asAdmin()).expect(204);

      const recreated = await request(app).post("/api/events").set(asAdmin()).send(baseEvent);

      expect(recreated.status).toBe(201);
    });

    it("responds 404 EVENT_NOT_FOUND for an id that does not exist", async () => {
      const response = await request(app).delete(`/api/events/${missingId()}`).set(asAdmin());

      expect(response.status).toBe(404);
      expect(response.body).toMatchObject({ error: { code: "EVENT_NOT_FOUND" } });
    });

    it("responds 400 INVALID_ID for a malformed id", async () => {
      const response = await request(app).delete("/api/events/123").set(asAdmin());

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("INVALID_ID");
    });

    it("forbids normal users (403) and keeps the event", async () => {
      const event = await createEvent();

      const response = await request(app).delete(`/api/events/${event.id}`).set(asUser());

      expect(response.status).toBe(403);
      expect(await eventsCollection().countDocuments()).toBe(1);
    });
  });
});
