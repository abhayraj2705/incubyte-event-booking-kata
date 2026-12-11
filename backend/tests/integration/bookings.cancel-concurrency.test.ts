import mongoose, { Types } from "mongoose";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { asAdmin, bearer, tokenFor } from "../helpers/auth.js";
import { DAY, FixedClock } from "../helpers/fixedClock.js";

/*
 * The same booking is cancelled by many simultaneous requests (e.g. a user
 * double-clicking, or retries). The invariant: it is cancelled once and its
 * tickets are returned exactly once, whatever order the requests interleave in.
 */

const NOW = new Date("2030-01-01T12:00:00.000Z");

describe("concurrent cancellations of the same booking", () => {
  const app = createApp({ clock: new FixedClock(NOW) });
  const owner = new Types.ObjectId().toString();
  const asOwner = () => bearer(tokenFor("user", owner));

  it("cancels once and returns the tickets exactly once", async () => {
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
      .set(asOwner())
      .send({ tickets: 4 })
      .expect(201);

    const responses = await Promise.all(
      Array.from({ length: 10 }, () =>
        request(app).post(`/api/bookings/${booking.body.id}/cancel`).set(asOwner()),
      ),
    );

    const statuses = responses.map((response) => response.status);
    expect(statuses.filter((status) => status === 200)).toHaveLength(1);
    expect(statuses.filter((status) => status === 400)).toHaveLength(9);
    const stored = await mongoose.connection.collection("events").findOne({ _id: new Types.ObjectId(event.body.id) });
    expect(stored!.seatsAvailable).toBe(10);
  });
});
