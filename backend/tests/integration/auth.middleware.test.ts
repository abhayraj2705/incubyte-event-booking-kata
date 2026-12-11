import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { env } from "../../src/config/env.js";
import { JwtTokenIssuer } from "../../src/modules/auth/tokenIssuer.js";
import { authenticate, requireAdmin } from "../../src/shared/http/auth.middleware.js";
import { errorHandler } from "../../src/shared/http/errorHandler.js";

/**
 * The middleware is exercised through a minimal app so these tests do not depend
 * on any particular feature route. Real routes are covered by their own tests.
 */
const tokens = new JwtTokenIssuer(env.jwtSecret, "1h");

const app = express();
app.get("/protected", authenticate(tokens), (req, res) => {
  res.json({ auth: req.auth });
});
app.get("/admin-only", authenticate(tokens), requireAdmin, (_req, res) => {
  res.json({ ok: true });
});
app.use(errorHandler);

const USER_ID = "665f1c2e8b3a4d0012345678";
const userToken = () => tokens.issue({ id: USER_ID, name: "Asha", email: "asha@example.com", role: "user" });
const adminToken = () => tokens.issue({ id: USER_ID, name: "Admin", email: "admin@example.com", role: "admin" });

const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

describe("authenticate middleware", () => {
  it("lets a request with a valid token through and exposes who made it", async () => {
    const response = await request(app).get("/protected").set(bearer(userToken()));

    expect(response.status).toBe(200);
    expect(response.body.auth).toEqual({ userId: USER_ID, role: "user" });
  });

  it("rejects a request without an Authorization header with 401 AUTH_REQUIRED", async () => {
    const response = await request(app).get("/protected");

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("AUTH_REQUIRED");
  });

  it("rejects a header that does not use the Bearer scheme", async () => {
    const response = await request(app).get("/protected").set({ Authorization: `Token ${userToken()}` });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("AUTH_REQUIRED");
  });

  const invalidTokens: Array<[string, () => string]> = [
    ["is not a JWT", () => "not-a-jwt"],
    ["is signed with a different secret", () => jwt.sign({ role: "user" }, "another-secret", { subject: USER_ID })],
    [
      "has expired",
      () =>
        jwt.sign({ role: "user", exp: Math.floor(Date.now() / 1000) - 60 }, env.jwtSecret, { subject: USER_ID }),
    ],
    ["has no subject", () => jwt.sign({ role: "user" }, env.jwtSecret)],
    ["carries an unknown role", () => jwt.sign({ role: "superuser" }, env.jwtSecret, { subject: USER_ID })],
  ];

  it.each(invalidTokens)("rejects a token that %s with 401 INVALID_TOKEN", async (_case, makeToken) => {
    const response = await request(app).get("/protected").set(bearer(makeToken()));

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("INVALID_TOKEN");
  });
});

describe("requireAdmin middleware", () => {
  it("lets an admin through", async () => {
    const response = await request(app).get("/admin-only").set(bearer(adminToken()));

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
  });

  it("rejects a normal user with 403 ADMIN_ONLY", async () => {
    const response = await request(app).get("/admin-only").set(bearer(userToken()));

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("ADMIN_ONLY");
  });

  it("still requires authentication first (401, not 403)", async () => {
    const response = await request(app).get("/admin-only");

    expect(response.status).toBe(401);
  });
});
