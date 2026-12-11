import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { env } from "../../src/config/env.js";

const LOGIN_URL = "/api/auth/login";

const account = {
  name: "Asha Rao",
  email: "asha@example.com",
  password: "Secret@123",
};

const INVALID_CREDENTIALS = {
  error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" },
};

describe("POST /api/auth/login", () => {
  const app = createApp();

  beforeEach(async () => {
    await request(app).post("/api/auth/register").send(account).expect(201);
  });

  describe("with correct credentials", () => {
    it("responds 200 with the public user and a token", async () => {
      const response = await request(app)
        .post(LOGIN_URL)
        .send({ email: account.email, password: account.password });

      expect(response.status).toBe(200);
      expect(response.body.user).toEqual({
        id: expect.any(String),
        name: "Asha Rao",
        email: "asha@example.com",
        role: "user",
      });
      expect(JSON.stringify(response.body)).not.toContain(account.password);
      expect(response.body.user).not.toHaveProperty("passwordHash");
    });

    it("issues a JWT whose subject is the user's id and carries the role", async () => {
      const response = await request(app)
        .post(LOGIN_URL)
        .send({ email: account.email, password: account.password });

      expect(response.status).toBe(200);
      const payload = jwt.verify(response.body.token, env.jwtSecret) as jwt.JwtPayload;
      expect(payload.sub).toBe(response.body.user.id);
      expect(payload.role).toBe("user");
    });

    it("matches the email case-insensitively", async () => {
      const response = await request(app)
        .post(LOGIN_URL)
        .send({ email: "  ASHA@Example.com ", password: account.password });

      expect(response.status).toBe(200);
      expect(response.body.user.email).toBe("asha@example.com");
    });

    it("reports the admin role for an admin account created outside the API", async () => {
      // Admins are only ever created by the seed script, which writes directly to the database.
      await mongoose.connection.collection("users").insertOne({
        name: "Admin",
        email: "admin@example.com",
        passwordHash: await bcrypt.hash("Admin@12345", 10),
        role: "admin",
      });

      const response = await request(app)
        .post(LOGIN_URL)
        .send({ email: "admin@example.com", password: "Admin@12345" });

      expect(response.status).toBe(200);
      expect(response.body.user.role).toBe("admin");
      const payload = jwt.verify(response.body.token, env.jwtSecret) as jwt.JwtPayload;
      expect(payload.role).toBe("admin");
    });
  });

  describe("with wrong credentials", () => {
    it("rejects a wrong password with 401", async () => {
      const response = await request(app)
        .post(LOGIN_URL)
        .send({ email: account.email, password: "Wrong@1234" });

      expect(response.status).toBe(401);
      expect(response.body).toEqual(INVALID_CREDENTIALS);
    });

    it("rejects an unknown email with the same 401 response, so accounts cannot be discovered", async () => {
      const response = await request(app)
        .post(LOGIN_URL)
        .send({ email: "nobody@example.com", password: account.password });

      expect(response.status).toBe(401);
      expect(response.body).toEqual(INVALID_CREDENTIALS);
    });
  });

  describe("with missing or invalid fields", () => {
    const invalidBodies: Array<[string, Record<string, unknown>]> = [
      ["email is missing", { password: account.password }],
      ["email is malformed", { email: "not-an-email", password: account.password }],
      ["password is missing", { email: account.email }],
      ["password is empty", { email: account.email, password: "" }],
      ["fields have the wrong type", { email: 42, password: true }],
    ];

    it.each(invalidBodies)("responds 400 when %s", async (_case, body) => {
      const response = await request(app).post(LOGIN_URL).send(body);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });
  });
});
