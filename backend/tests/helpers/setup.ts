import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach } from "vitest";
import { connectDatabase, disconnectDatabase } from "../../src/config/db.js";
import { env } from "../../src/config/env.js";
import { clearDatabase } from "./db.js";

// Integration tests run against the real MongoDB test database (Docker), never an in-memory one.
beforeAll(async () => {
  if (!env.mongoUri.includes("_test")) {
    throw new Error(`Refusing to run tests against a non-test database: ${env.mongoUri}`);
  }
  await connectDatabase(env.mongoUri);
  // Build indexes up front so unique-constraint tests are reliable.
  await mongoose.syncIndexes();
});

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await disconnectDatabase();
});
