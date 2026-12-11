/**
 * Adds demo events (dated relative to now) for local development and screenshots.
 * Safe to re-run: events whose codes already exist are left unchanged.
 * Usage: npm run seed:events
 */
import mongoose from "mongoose";
import { connectDatabase, disconnectDatabase } from "../src/config/db.js";
import { env } from "../src/config/env.js";
import { MongoEventRepository } from "../src/modules/events/event.repository.js";
import { seedEvents } from "../src/modules/events/seedEvents.js";
import { systemClock } from "../src/shared/clock.js";

async function main(): Promise<void> {
  await connectDatabase(env.mongoUri);
  await mongoose.syncIndexes();

  const { created, skipped } = await seedEvents({ events: new MongoEventRepository(), clock: systemClock });

  console.log(`Created ${created.length} demo event(s)${created.length ? `: ${created.join(", ")}` : ""}.`);
  if (skipped.length) console.log(`Already present, left unchanged: ${skipped.join(", ")}.`);
}

main()
  .catch((error: unknown) => {
    console.error("Failed to seed events:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => disconnectDatabase());
