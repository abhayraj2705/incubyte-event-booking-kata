import request from "supertest";
import { createApp } from "../../src/app.js";
import { asAdmin, asUser } from "../helpers/auth.js";
import { DAY, FixedClock } from "../helpers/fixedClock.js";

const SEARCH_URL = "/api/events/search";
const NOW = new Date("2030-01-01T12:00:00.000Z");
const at = (days: number) => new Date(NOW.getTime() + days * DAY).toISOString();

/** A small catalogue covering every filter. PAST has already happened. */
const catalogue = [
  { eventCode: "ROCK", name: "Rock Night", venue: "Arena Hall", category: "concert", dateTime: at(1), ticketPrice: 50 },
  { eventCode: "JAZZ", name: "Jazz Evening", venue: "Blue Note Club", category: "concert", dateTime: at(5), ticketPrice: 80 },
  { eventCode: "TECH", name: "Tech Summit 2030", venue: "Convention Centre", category: "conference", dateTime: at(10), ticketPrice: 199.99 },
  { eventCode: "DERBY", name: "City Derby", venue: "Arena Stadium", category: "sports", dateTime: at(20), ticketPrice: 30 },
  { eventCode: "HAMLET", name: "Hamlet", venue: "Royal Theatre", category: "theatre", dateTime: at(30), ticketPrice: 0 },
  { eventCode: "PAST", name: "Old Rock Show", venue: "Arena Hall", category: "concert", dateTime: at(-1), ticketPrice: 50 },
];

describe("GET /api/events/search", () => {
  const app = createApp({ clock: new FixedClock(NOW) });

  beforeEach(async () => {
    for (const event of catalogue) {
      await request(app)
        .post("/api/events")
        .set(asAdmin())
        .send({ ...event, seatsAvailable: 100 })
        .expect(201);
    }
  });

  /** Runs a search and returns the matching event codes in response order. */
  async function search(query: Record<string, string | number>): Promise<string[]> {
    const response = await request(app).get(SEARCH_URL).query(query).set(asUser());
    expect(response.status).toBe(200);
    return response.body.map((event: { eventCode: string }) => event.eventCode);
  }

  describe("filters", () => {
    it("by name: partial and case-insensitive, upcoming events only", async () => {
      expect(await search({ name: "rock" })).toEqual(["ROCK"]);
      expect(await search({ name: "NIGHT" })).toEqual(["ROCK"]);
    });

    it("by venue: partial and case-insensitive", async () => {
      expect(await search({ venue: "arena" })).toEqual(["ROCK", "DERBY"]);
    });

    it("by category", async () => {
      expect(await search({ category: "concert" })).toEqual(["ROCK", "JAZZ"]);
      expect(await search({ category: "theatre" })).toEqual(["HAMLET"]);
    });

    it("by date range: from only, to only, and both (inclusive)", async () => {
      expect(await search({ from: at(4) })).toEqual(["JAZZ", "TECH", "DERBY", "HAMLET"]);
      expect(await search({ to: at(6) })).toEqual(["ROCK", "JAZZ"]);
      expect(await search({ from: at(5), to: at(10) })).toEqual(["JAZZ", "TECH"]);
    });

    it("by price range: min only, max only, and both (inclusive)", async () => {
      expect(await search({ minPrice: 80 })).toEqual(["JAZZ", "TECH"]);
      expect(await search({ maxPrice: 30 })).toEqual(["DERBY", "HAMLET"]);
      expect(await search({ minPrice: 30, maxPrice: 80 })).toEqual(["ROCK", "JAZZ", "DERBY"]);
    });

    it("combines several filters", async () => {
      expect(await search({ category: "concert", venue: "arena", maxPrice: 60 })).toEqual(["ROCK"]);
    });

    it("returns every upcoming event, soonest first, when no filter is given", async () => {
      expect(await search({})).toEqual(["ROCK", "JAZZ", "TECH", "DERBY", "HAMLET"]);
    });

    it("returns an empty list when nothing matches", async () => {
      expect(await search({ name: "opera gala" })).toEqual([]);
    });

    it("treats regex special characters in text filters literally", async () => {
      expect(await search({ name: ".*" })).toEqual([]);
      expect(await search({ name: "(" })).toEqual([]);
      expect(await search({ name: "summit 2030" })).toEqual(["TECH"]);
    });
  });

  describe("validation", () => {
    const invalidQueries: Array<[string, Record<string, string | number>]> = [
      ["from is after to", { from: at(10), to: at(5) }],
      ["minPrice is greater than maxPrice", { minPrice: 100, maxPrice: 10 }],
      ["the category is not supported", { category: "opera" }],
      ["a price is not a number", { minPrice: "cheap" }],
      ["a price is negative", { maxPrice: -1 }],
      ["a date is not a valid date-time", { from: "next week" }],
    ];

    it.each(invalidQueries)("responds 400 when %s", async (_case, query) => {
      const response = await request(app).get(SEARCH_URL).query(query).set(asUser());

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });
  });

  it("requires authentication (401)", async () => {
    const response = await request(app).get(SEARCH_URL).query({ name: "rock" });

    expect(response.status).toBe(401);
  });
});
