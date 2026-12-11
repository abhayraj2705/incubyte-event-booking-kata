import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { BcryptPasswordHasher } from "../../src/modules/auth/passwordHasher.js";
import { seedAdmin } from "../../src/modules/auth/seedAdmin.js";
import { MongoUserRepository } from "../../src/modules/auth/user.repository.js";
import { ValidationError } from "../../src/shared/errors/AppError.js";

const deps = { users: new MongoUserRepository(), passwords: new BcryptPasswordHasher() };
const admin = { name: "Admin", email: "Admin@Example.com", password: "Admin@12345" };

const users = () => mongoose.connection.collection("users");

describe("seedAdmin", () => {
  it("creates an admin account that can log in through the API", async () => {
    const result = await seedAdmin(deps, admin);

    expect(result).toBe("created");
    const login = await request(createApp())
      .post("/api/auth/login")
      .send({ email: "admin@example.com", password: admin.password });
    expect(login.status).toBe(200);
    expect(login.body.user.role).toBe("admin");
  });

  it("stores the password as a bcrypt hash and normalises the email", async () => {
    await seedAdmin(deps, admin);

    const stored = await users().findOne({ email: "admin@example.com" });
    expect(stored).not.toBeNull();
    expect(stored!.passwordHash).toMatch(/^\$2[aby]\$/);
  });

  it("is safe to run twice: the second run changes nothing", async () => {
    await seedAdmin(deps, admin);

    const second = await seedAdmin(deps, { ...admin, password: "Different@123" });

    expect(second).toBe("already-exists");
    expect(await users().countDocuments()).toBe(1);
    const login = await request(createApp())
      .post("/api/auth/login")
      .send({ email: "admin@example.com", password: admin.password });
    expect(login.status).toBe(200);
  });

  it.each([
    ["the email is invalid", { ...admin, email: "not-an-email" }],
    ["the password is shorter than 8 characters", { ...admin, password: "short" }],
    ["the name is blank", { ...admin, name: " " }],
  ])("refuses to create an admin when %s", async (_case, input) => {
    await expect(seedAdmin(deps, input)).rejects.toBeInstanceOf(ValidationError);
    expect(await users().countDocuments()).toBe(0);
  });
});
