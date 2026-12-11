import { Types } from "mongoose";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { asAdmin, bearer, tokenFor } from "../helpers/auth.js";
import { DAY, FixedClock, HOUR } from "../helpers/fixedClock.js";

const NOW = new Date("2030-01-01T12:00:00.000Z");
const MY_BOOKINGS_URL = "/api/bookings/me";

describe("GET /api/bookings/me", () => {
  let clock: FixedClock;
  let app: ReturnType<typeof createApp>;
  const me = new Types.ObjectId().toString();
  const someoneElse = new Types.ObjectId().toString();
  const asMe = () => bearer(tokenFor("user", me));

  beforeEach(() => {
    clock = new FixedClock(NOW);
    app = createApp({ clock });
  });

  async function createEvent(eventCode: string, overrides: Record<string, unknown> = {}) {
    const response = await request(app)
      .post("/api/events")
      .set(asAdmin())
      .send({
        eventCode,
        name: `Event ${eventCode}`,
        venue: "Arena Hall",
        category: "concert",
        dateTime: new Date(NOW.getTime() + 10 * DAY).toISOString(),
        ticketPrice: 20,
        seatsAvailable: 50,
        ...overrides,
      })
      .expect(201);
    return response.body as { id: string; eventCode: string };
  }

  const bookAs = (userId: string, eventId: string, tickets: number) =>
    request(app)
      .post(`/api/events/${eventId}/book`)
      .set(bearer(tokenFor("user", userId)))
      .send({ tickets })
      .expect(201);

  it("returns only the logged-in user's bookings, newest first", async () => {
    const rock = await createEvent("ROCK");
    const jazz = await createEvent("JAZZ");
    await bookAs(me, rock.id, 2);
    clock.advanceBy(HOUR);
    await bookAs(someoneElse, rock.id, 5);
    clock.advanceBy(HOUR);
    await bookAs(me, jazz.id, 1);

    const response = await request(app).get(MY_BOOKINGS_URL).set(asMe());

    expect(response.status).toBe(200);
    expect(response.body.map((booking: { event: { eventCode: string } }) => booking.event.eventCode)).toEqual([
      "JAZZ",
      "ROCK",
    ]);
  });

  it("includes the booking details and the event's details", async () => {
    const rock = await createEvent("ROCK", { name: "Rock Night", venue: "Open Air", ticketPrice: 49.99 });
    await bookAs(me, rock.id, 3);

    const response = await request(app).get(MY_BOOKINGS_URL).set(asMe());

    expect(response.body).toEqual([
      {
        id: expect.any(String),
        eventId: rock.id,
        tickets: 3,
        totalPrice: 149.97,
        bookedAt: NOW.toISOString(),
        status: "confirmed",
        event: {
          id: rock.id,
          eventCode: "ROCK",
          name: "Rock Night",
          venue: "Open Air",
          category: "concert",
          dateTime: new Date(NOW.getTime() + 10 * DAY).toISOString(),
          ticketPrice: 49.99,
          seatsAvailable: 47,
        },
      },
    ]);
  });

  it("shows the price paid, even after the event's price changes", async () => {
    const rock = await createEvent("ROCK", { ticketPrice: 20 });
    await bookAs(me, rock.id, 2);
    await request(app).put(`/api/events/${rock.id}`).set(asAdmin()).send({ ticketPrice: 99 }).expect(200);

    const response = await request(app).get(MY_BOOKINGS_URL).set(asMe());

    expect(response.status).toBe(200);
    expect(response.body[0].totalPrice).toBe(40);
    expect(response.body[0].event.ticketPrice).toBe(99);
  });

  it("returns an empty list when the user has no bookings", async () => {
    const rock = await createEvent("ROCK");
    await bookAs(someoneElse, rock.id, 1);

    const response = await request(app).get(MY_BOOKINGS_URL).set(asMe());

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it("requires authentication (401)", async () => {
    const response = await request(app).get(MY_BOOKINGS_URL);

    expect(response.status).toBe(401);
  });
});
