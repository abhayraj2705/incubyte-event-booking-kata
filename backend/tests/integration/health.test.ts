import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "../../src/app.js";

describe("walking skeleton", () => {
  it("responds to GET /api/health", async () => {
    const response = await request(createApp()).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });

  it("is connected to the MongoDB test database running as a replica set", async () => {
    const db = mongoose.connection.db!;
    const hello = await db.admin().command({ hello: 1 });

    expect(db.databaseName).toBe("event_booking_test");
    expect(hello.setName).toBe("rs0");
  });
});
