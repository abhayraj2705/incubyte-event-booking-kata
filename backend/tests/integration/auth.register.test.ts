import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { env } from "../../src/config/env.js";

const REGISTER_URL = "/api/auth/register";

const validUser = {
  name: "Asha Rao",
  email: "asha@example.com",
  password: "Secret@123",
};

/** Reads users straight from MongoDB so the tests check what was really persisted. */
function usersCollection() {
  return mongoose.connection.collection("users");
}

describe("POST /api/auth/register", () => {
  const app = createApp();

  describe("with valid data", () => {
    it("creates the user and responds 201 with the public user and a token", async () => {
      const response = await request(app).post(REGISTER_URL).send(validUser);

      expect(response.status).toBe(201);
      expect(response.body.user).toEqual({
        id: expect.any(String),
        name: "Asha Rao",
        email: "asha@example.com",
        role: "user",
      });
      expect(response.body.token).toEqual(expect.any(String));
    });

    it("issues a JWT whose subject is the new user's id and carries the role", async () => {
      const response = await request(app).post(REGISTER_URL).send(validUser);

      expect(response.status).toBe(201);
      const payload = jwt.verify(response.body.token, env.jwtSecret) as jwt.JwtPayload;
      expect(payload.sub).toBe(response.body.user.id);
      expect(payload.role).toBe("user");
    });

    it("never returns the password or its hash", async () => {
      const response = await request(app).post(REGISTER_URL).send(validUser);

      expect(response.status).toBe(201);
      const body = JSON.stringify(response.body);
      expect(body).not.toContain(validUser.password);
      expect(response.body.user).not.toHaveProperty("password");
      expect(response.body.user).not.toHaveProperty("passwordHash");
    });

    it("stores a bcrypt hash instead of the plain-text password", async () => {
      await request(app).post(REGISTER_URL).send(validUser);

      const stored = await usersCollection().findOne({ email: validUser.email });
      expect(stored).not.toBeNull();
      expect(stored!.passwordHash).toMatch(/^\$2[aby]\$/);
      expect(stored!.passwordHash).not.toBe(validUser.password);
      expect(stored).not.toHaveProperty("password");
    });

    it("normalises the email to lowercase and trims the name", async () => {
      const response = await request(app)
        .post(REGISTER_URL)
        .send({ ...validUser, name: "  Asha Rao  ", email: "Asha@Example.COM" });

      expect(response.status).toBe(201);
      expect(response.body.user.name).toBe("Asha Rao");
      expect(response.body.user.email).toBe("asha@example.com");
    });

    it("ignores a role in the request body, so nobody can self-register as admin", async () => {
      const response = await request(app)
        .post(REGISTER_URL)
        .send({ ...validUser, role: "admin" });

      expect(response.status).toBe(201);
      expect(response.body.user.role).toBe("user");
      const stored = await usersCollection().findOne({ email: validUser.email });
      expect(stored!.role).toBe("user");
    });
  });

  describe("with an email that is already registered", () => {
    it("rejects the duplicate with 409 and a clear error", async () => {
      await request(app).post(REGISTER_URL).send(validUser);

      const response = await request(app).post(REGISTER_URL).send(validUser);

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        error: {
          code: "EMAIL_ALREADY_REGISTERED",
          message: expect.stringContaining("already registered"),
        },
      });
    });

    it("treats emails case-insensitively when checking for duplicates", async () => {
      await request(app).post(REGISTER_URL).send(validUser);

      const response = await request(app)
        .post(REGISTER_URL)
        .send({ ...validUser, email: "ASHA@example.com" });

      expect(response.status).toBe(409);
      expect(await usersCollection().countDocuments()).toBe(1);
    });
  });

  describe("with missing or invalid fields", () => {
    const invalidBodies: Array<[string, Record<string, unknown>]> = [
      ["name is missing", { email: validUser.email, password: validUser.password }],
      ["name is blank", { ...validUser, name: "   " }],
      ["email is missing", { name: validUser.name, password: validUser.password }],
      ["email is malformed", { ...validUser, email: "not-an-email" }],
      ["password is missing", { name: validUser.name, email: validUser.email }],
      ["password is shorter than 8 characters", { ...validUser, password: "short1" }],
      ["fields have the wrong type", { name: 123, email: true, password: ["x"] }],
    ];

    it.each(invalidBodies)("responds 400 when %s and creates no user", async (_case, body) => {
      const response = await request(app).post(REGISTER_URL).send(body);

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
      expect(response.body.error.message).toEqual(expect.any(String));
      expect(await usersCollection().countDocuments()).toBe(0);
    });
  });
});
