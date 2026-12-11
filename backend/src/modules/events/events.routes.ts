import { Router } from "express";
import { requireAdmin } from "../../shared/http/auth.middleware.js";
import { validateBody, validateIdParam } from "../../shared/http/validate.js";
import type { EventsController } from "./events.controller.js";
import { addSeatsSchema, createEventSchema, updateEventSchema } from "./events.schemas.js";

/**
 * Event routes, mounted at /api/events behind `authenticate` (see app.ts).
 * Reading is open to any logged-in user; every change requires an admin.
 */
export function eventsRoutes(controller: EventsController): Router {
  const router = Router();
  router.get("/", controller.listUpcoming);
  router.get("/search", controller.search);
  router.post("/", requireAdmin, validateBody(createEventSchema), controller.create);
  router.put("/:id", requireAdmin, validateIdParam(), validateBody(updateEventSchema), controller.update);
  router.post("/:id/add-seats", requireAdmin, validateIdParam(), validateBody(addSeatsSchema), controller.addSeats);
  router.delete("/:id", requireAdmin, validateIdParam(), controller.delete);
  return router;
}
