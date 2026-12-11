import mongoose, { Types } from "mongoose";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { asAdmin, asUser } from "../helpers/auth.js";
import { DAY, FixedClock } from "../helpers/fixedClock.js";

const NOW = new Date("2030-01-01T12:00:00.000Z");
const events = () => mongoose.connection.collection("events");

describe("POST /api/events/:id/add-seats", () => {
  const app = createApp({ clock: new FixedClock(NOW) });

  async function createEvent(seatsAvailable = 10): Promise<string> {
    const response = await request(app)
      .post("/api/events")
      .set(asAdmin())
      .send({
        eventCode: "EVT001",
        name: "Rock Night",
        venue: "Arena Hall",
        category: "concert",
        dateTime: new Date(NOW.getTime() + DAY).toISOString(),
        ticketPrice: 25,
        seatsAvailable,
      })
      .expect(201);
    return response.body.id;
  }

  const addSeats = (eventId: string, body: unknown, auth = asAdmin()) =>
    request(app).post(`/api/events/${eventId}/add-seats`).set(auth).send(body as object);

  async function seatsOf(eventId: string): Promise<number> {
    return (await events().findOne({ _id: new Types.ObjectId(eventId) }))!.seatsAvailable;
  }

  it("adds the seats and responds 200 with the updated event", async () => {
    const eventId = await createEvent(10);

    const response = await addSeats(eventId, { seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: eventId, eventCode: "EVT001", seatsAvailable: 60 });
    expect(await seatsOf(eventId)).toBe(60);
  });

  it("makes a sold-out event bookable again", async () => {
    const eventId = await createEvent(0);

    await addSeats(eventId, { seats: 2 }).expect(200);
    const booking = await request(app).post(`/api/events/${eventId}/book`).set(asUser()).send({ tickets: 2 });

    expect(booking.status).toBe(201);
    expect(await seatsOf(eventId)).toBe(0);
  });

  it("adds every seat when several admins add seats at the same time", async () => {
    const eventId = await createEvent(0);

    await Promise.all(Array.from({ length: 10 }, () => addSeats(eventId, { seats: 5 }).expect(200)));

    expect(await seatsOf(eventId)).toBe(50);
  });

  const invalidBodies: Array<[string, unknown]> = [
    ["zero seats", { seats: 0 }],
    ["a negative number", { seats: -5 }],
    ["a fraction", { seats: 2.5 }],
    ["a numeric string", { seats: "50" }],
    ["a missing seats field", {}],
  ];

  it.each(invalidBodies)("rejects %s with 400 and leaves seats unchanged", async (_case, body) => {
    const eventId = await createEvent(10);

    const response = await addSeats(eventId, body);

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: "VALIDATION_ERROR" } });
    expect(await seatsOf(eventId)).toBe(10);
  });

  it("responds 404 EVENT_NOT_FOUND for an event that does not exist", async () => {
    const response = await addSeats(new Types.ObjectId().toString(), { seats: 5 });

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "EVENT_NOT_FOUND" } });
  });

  it("responds 400 INVALID_ID for a malformed id", async () => {
    const response = await addSeats("bad-id", { seats: 5 });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: "INVALID_ID" } });
  });

  it("forbids normal users (403) and leaves seats unchanged", async () => {
    const eventId = await createEvent(10);

    const response = await addSeats(eventId, { seats: 5 }, asUser());

    expect(response.status).toBe(403);
    expect(await seatsOf(eventId)).toBe(10);
  });

  it("requires authentication (401)", async () => {
    const eventId = await createEvent(10);

    const response = await request(app).post(`/api/events/${eventId}/add-seats`).send({ seats: 5 });

    expect(response.status).toBe(401);
    expect(await seatsOf(eventId)).toBe(10);
  });
});
