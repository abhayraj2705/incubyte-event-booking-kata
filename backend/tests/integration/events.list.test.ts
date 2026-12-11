import request from "supertest";
import { createApp } from "../../src/app.js";
import { asAdmin, asUser } from "../helpers/auth.js";
import { DAY, FixedClock, HOUR } from "../helpers/fixedClock.js";

const EVENTS_URL = "/api/events";
const NOW = new Date("2030-01-01T12:00:00.000Z");

/** Builds an event payload whose date is relative to the frozen "now". */
function eventAt(code: string, offsetMs: number, overrides: Record<string, unknown> = {}) {
  return {
    eventCode: code,
    name: `Event ${code}`,
    venue: "Main Hall",
    category: "conference",
    dateTime: new Date(NOW.getTime() + offsetMs).toISOString(),
    ticketPrice: 25,
    seatsAvailable: 100,
    ...overrides,
  };
}

describe("GET /api/events", () => {
  // Fresh clock per test, because some tests move time forward.
  // NOW is in 2030, so every "past" event here is still in the real future: only the
  // injected clock can make these tests pass.
  let clock: FixedClock;
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    clock = new FixedClock(NOW);
    app = createApp({ clock });
  });

  async function createEvents(...events: ReturnType<typeof eventAt>[]) {
    for (const event of events) {
      await request(app).post(EVENTS_URL).set(asAdmin()).send(event).expect(201);
    }
  }

  it("returns only upcoming events, soonest first", async () => {
    await createEvents(
      eventAt("LATER", 3 * DAY),
      eventAt("PAST", -2 * DAY),
      eventAt("SOON", 2 * HOUR),
      eventAt("YESTERDAY", -1 * DAY),
    );

    const response = await request(app).get(EVENTS_URL).set(asUser());

    expect(response.status).toBe(200);
    expect(response.body.map((event: { eventCode: string }) => event.eventCode)).toEqual(["SOON", "LATER"]);
  });

  it("treats an event starting exactly now as already started", async () => {
    await createEvents(eventAt("NOW", 0), eventAt("JUST-AFTER", 1));

    const response = await request(app).get(EVENTS_URL).set(asUser());

    expect(response.status).toBe(200);
    expect(response.body.map((event: { eventCode: string }) => event.eventCode)).toEqual(["JUST-AFTER"]);
  });

  it("still lists sold-out upcoming events, so the UI can show them as sold out", async () => {
    await createEvents(eventAt("SOLD-OUT", DAY, { seatsAvailable: 0 }));

    const response = await request(app).get(EVENTS_URL).set(asUser());

    expect(response.body).toHaveLength(1);
    expect(response.body[0].seatsAvailable).toBe(0);
  });

  it("returns each event in the public event format", async () => {
    await createEvents(eventAt("SHAPE", DAY, { ticketPrice: 12.5 }));

    const response = await request(app).get(EVENTS_URL).set(asUser());

    expect(response.body).toEqual([
      {
        id: expect.any(String),
        eventCode: "SHAPE",
        name: "Event SHAPE",
        venue: "Main Hall",
        category: "conference",
        dateTime: new Date(NOW.getTime() + DAY).toISOString(),
        ticketPrice: 12.5,
        seatsAvailable: 100,
      },
    ]);
  });

  it("returns an empty list when there are no upcoming events", async () => {
    await createEvents(eventAt("OLD", -DAY));

    const response = await request(app).get(EVENTS_URL).set(asUser());

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it("uses the injected clock, not the real time", async () => {
    await createEvents(eventAt("SOON", HOUR));
    clock.advanceBy(2 * HOUR);

    const response = await request(app).get(EVENTS_URL).set(asUser());

    expect(response.body).toEqual([]);
  });

  it("requires authentication (401)", async () => {
    const response = await request(app).get(EVENTS_URL);

    expect(response.status).toBe(401);
  });
});
