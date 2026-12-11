import mongoose, { Types } from "mongoose";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { asAdmin, bearer, tokenFor } from "../helpers/auth.js";
import { DAY, FixedClock } from "../helpers/fixedClock.js";

const NOW = new Date("2030-01-01T12:00:00.000Z");
const events = () => mongoose.connection.collection("events");

describe("DELETE /api/events/:id when the event has bookings", () => {
  const app = createApp({ clock: new FixedClock(NOW) });
  const customer = new Types.ObjectId().toString();
  const asCustomer = () => bearer(tokenFor("user", customer));

  async function eventWithBooking(): Promise<{ eventId: string; bookingId: string }> {
    const event = await request(app)
      .post("/api/events")
      .set(asAdmin())
      .send({
        eventCode: "EVT001",
        name: "Rock Night",
        venue: "Arena Hall",
        category: "concert",
        dateTime: new Date(NOW.getTime() + DAY).toISOString(),
        ticketPrice: 20,
        seatsAvailable: 10,
      })
      .expect(201);
    const booking = await request(app)
      .post(`/api/events/${event.body.id}/book`)
      .set(asCustomer())
      .send({ tickets: 2 })
      .expect(201);
    return { eventId: event.body.id, bookingId: booking.body.id };
  }

  it("refuses with 409 EVENT_HAS_BOOKINGS while a confirmed booking exists, and keeps the event", async () => {
    const { eventId } = await eventWithBooking();

    const response = await request(app).delete(`/api/events/${eventId}`).set(asAdmin());

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: {
        code: "EVENT_HAS_BOOKINGS",
        message: "This event has confirmed bookings and cannot be deleted",
      },
    });
    expect(await events().countDocuments({ _id: new Types.ObjectId(eventId) })).toBe(1);
  });

  it("allows deleting once every booking has been cancelled", async () => {
    const { eventId, bookingId } = await eventWithBooking();
    await request(app).post(`/api/bookings/${bookingId}/cancel`).set(asCustomer()).expect(200);

    const response = await request(app).delete(`/api/events/${eventId}`).set(asAdmin());

    expect(response.status).toBe(204);
    expect(await events().countDocuments()).toBe(0);
  });
});
