/**
 * Creates the admin account from ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD in .env.
 * Usage: npm run seed:admin
 */
import mongoose from "mongoose";
import { connectDatabase, disconnectDatabase } from "../src/config/db.js";
import { env } from "../src/config/env.js";
import { BcryptPasswordHasher } from "../src/modules/auth/passwordHasher.js";
import { seedAdmin } from "../src/modules/auth/seedAdmin.js";
import { MongoUserRepository } from "../src/modules/auth/user.repository.js";

async function main(): Promise<void> {
  await connectDatabase(env.mongoUri);
  await mongoose.syncIndexes();

  const email = process.env.ADMIN_EMAIL ?? "";
  const result = await seedAdmin(
    { users: new MongoUserRepository(), passwords: new BcryptPasswordHasher() },
    { name: process.env.ADMIN_NAME ?? "Admin", email, password: process.env.ADMIN_PASSWORD ?? "" },
  );

  console.log(
    result === "created"
      ? `Admin account created for ${email}.`
      : `An account for ${email} already exists; nothing was changed.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error("Failed to seed admin:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => disconnectDatabase());
