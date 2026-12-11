import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { EVENT_CATEGORIES } from "../../src/modules/events/event.model.js";
import { MongoEventRepository } from "../../src/modules/events/event.repository.js";
import { seedEvents } from "../../src/modules/events/seedEvents.js";
import { asUser } from "../helpers/auth.js";
import { FixedClock, HOUR } from "../helpers/fixedClock.js";

const NOW = new Date("2030-01-15T09:00:00.000Z");
const clock = new FixedClock(NOW);
const deps = { events: new MongoEventRepository(), clock };

const events = () => mongoose.connection.collection("events");

describe("seedEvents", () => {
  it("creates upcoming demo events that the API lists", async () => {
    const result = await seedEvents(deps);

    expect(result.created.length).toBeGreaterThanOrEqual(6);
    expect(result.skipped).toEqual([]);
    const list = await request(createApp({ clock })).get("/api/events").set(asUser());
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(result.created.length);
  });

  it("dates every event after now", async () => {
    await seedEvents(deps);

    const docs = await events().find().toArray();
    expect(docs.every((doc) => (doc.dateTime as Date).getTime() > NOW.getTime())).toBe(true);
  });

  it("covers every category and the interesting seat states", async () => {
    await seedEvents(deps);

    const docs = await events().find().toArray();
    const seats = docs.map((doc) => doc.seatsAvailable as number);
    expect(new Set(docs.map((doc) => doc.category))).toEqual(new Set(EVENT_CATEGORIES));
    expect(seats).toContain(0);
    expect(seats.some((n) => n > 0 && n <= 10)).toBe(true);
    expect(docs.some((doc) => (doc.dateTime as Date).getTime() - NOW.getTime() <= 3 * HOUR)).toBe(true);
  });

  it("is safe to run twice: the second run creates nothing", async () => {
    const first = await seedEvents(deps);

    const second = await seedEvents(deps);

    expect(second.created).toEqual([]);
    expect([...second.skipped].sort()).toEqual([...first.created].sort());
    expect(await events().countDocuments()).toBe(first.created.length);
  });
});
