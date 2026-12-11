import { Router } from "express";
import { validateIdParam } from "../../shared/http/validate.js";
import type { BookingsController } from "./bookings.controller.js";

/** The caller's own bookings, mounted at /api/bookings behind `authenticate` (see app.ts). */
export function bookingsRoutes(controller: BookingsController): Router {
  const router = Router();
  router.get("/me", controller.listMine);
  router.post("/:id/cancel", validateIdParam(), controller.cancel);
  return router;
}

/** Booking actions nested under an event, mounted at /api/events behind `authenticate`. */
export function eventBookingRoutes(controller: BookingsController): Router {
  const router = Router();
  router.post("/:id/book", validateIdParam(), controller.book);
  return router;
}
