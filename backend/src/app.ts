import cors from "cors";
import express, { type Express } from "express";
import { env } from "./config/env.js";
import { AuthController } from "./modules/auth/auth.controller.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { AuthService } from "./modules/auth/auth.service.js";
import { BcryptPasswordHasher } from "./modules/auth/passwordHasher.js";
import { JwtTokenIssuer } from "./modules/auth/tokenIssuer.js";
import { MongoUserRepository } from "./modules/auth/user.repository.js";
import { MongoBookingRepository } from "./modules/bookings/booking.repository.js";
import { BookingsController } from "./modules/bookings/bookings.controller.js";
import { bookingsRoutes, eventBookingRoutes } from "./modules/bookings/bookings.routes.js";
import { BookingsService } from "./modules/bookings/bookings.service.js";
import { MongoEventRepository } from "./modules/events/event.repository.js";
import { EventsController } from "./modules/events/events.controller.js";
import { eventsRoutes } from "./modules/events/events.routes.js";
import { EventsService } from "./modules/events/events.service.js";
import { systemClock, type Clock } from "./shared/clock.js";
import { authenticate } from "./shared/http/auth.middleware.js";
import { errorHandler } from "./shared/http/errorHandler.js";
import { MongoTransactionRunner } from "./shared/transaction.js";

/** Everything the app needs from the outside world, injected so tests can swap it. */
export interface AppDependencies {
  clock: Clock;
  corsOrigin: string;
  jwtSecret: string;
  jwtExpiresIn: string;
}

/**
 * Composition root: builds the Express app and wires repositories, services and
 * controllers together by hand. server.ts uses it for production; tests build
 * their own instance.
 */
export function createApp(overrides: Partial<AppDependencies> = {}): Express {
  const deps: AppDependencies = {
    clock: systemClock,
    corsOrigin: "*",
    jwtSecret: env.jwtSecret,
    jwtExpiresIn: env.jwtExpiresIn,
    ...overrides,
  };

  const tokens = new JwtTokenIssuer(deps.jwtSecret, deps.jwtExpiresIn);
  const authService = new AuthService(new MongoUserRepository(), new BcryptPasswordHasher(), tokens);
  const eventRepository = new MongoEventRepository();
  const bookingRepository = new MongoBookingRepository();
  const transactions = new MongoTransactionRunner();
  const eventsService = new EventsService(eventRepository, bookingRepository, transactions, deps.clock);
  const bookingsService = new BookingsService(eventRepository, bookingRepository, transactions, deps.clock);
  const bookingsController = new BookingsController(bookingsService);

  const app = express();
  app.use(cors({ origin: deps.corsOrigin }));
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });
  app.use("/api/auth", authRoutes(new AuthController(authService)));
  // Every event and booking route needs a logged-in user; authenticate once per group.
  const requireLogin = authenticate(tokens);
  app.use(
    "/api/events",
    requireLogin,
    eventsRoutes(new EventsController(eventsService)),
    eventBookingRoutes(bookingsController),
  );
  app.use("/api/bookings", requireLogin, bookingsRoutes(bookingsController));

  app.use(errorHandler);
  return app;
}
