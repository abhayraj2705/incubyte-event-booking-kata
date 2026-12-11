import { Router } from "express";
import { authenticate } from "../../shared/http/auth.middleware.js";
import { validateIdParam } from "../../shared/http/validate.js";
import type { TokenVerifier } from "../auth/tokenIssuer.js";
import type { BookingsController } from "./bookings.controller.js";

/** The caller's own bookings: mounted at /api/bookings. */
export function bookingsRoutes(controller: BookingsController, tokens: TokenVerifier): Router {
  const router = Router();
  router.use(authenticate(tokens));
  router.get("/me", controller.listMine);
  router.post("/:id/cancel", validateIdParam(), controller.cancel);
  return router;
}

/** Booking actions nested under an event: mounted at /api/events. */
export function eventBookingRoutes(controller: BookingsController, tokens: TokenVerifier): Router {
  const router = Router();
  router.post("/:id/book", authenticate(tokens), validateIdParam(), controller.book);
  return router;
}
