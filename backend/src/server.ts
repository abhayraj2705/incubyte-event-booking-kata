import mongoose from "mongoose";
import { createApp } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { systemClock } from "./shared/clock.js";

async function main(): Promise<void> {
  await connectDatabase(env.mongoUri);
  // Make sure unique indexes (e.g. event code) exist before serving requests.
  await mongoose.syncIndexes();

  const app = createApp({ clock: systemClock, corsOrigin: env.corsOrigin });
  app.listen(env.port, () => {
    console.log(`API listening on http://localhost:${env.port}`);
  });
}

main().catch((error: unknown) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
