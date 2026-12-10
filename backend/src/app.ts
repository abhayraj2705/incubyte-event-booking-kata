import cors from "cors";
import express, { type Express } from "express";
import { systemClock, type Clock } from "./shared/clock.js";

/** Everything the app needs from the outside world, injected so tests can swap it. */
export interface AppDependencies {
  clock: Clock;
  corsOrigin: string;
}

/**
 * Composition root: builds the Express app from its dependencies.
 * server.ts uses it for production; tests build their own instance.
 */
export function createApp(deps: Partial<AppDependencies> = {}): Express {
  // `clock` will be handed to the services as features are added.
  const { corsOrigin }: AppDependencies = { clock: systemClock, corsOrigin: "*", ...deps };

  const app = express();
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  return app;
}
