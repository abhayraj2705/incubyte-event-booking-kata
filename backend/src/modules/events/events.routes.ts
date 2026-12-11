import { Router } from "express";
import type { TokenVerifier } from "../auth/tokenIssuer.js";
import { authenticate, requireAdmin } from "../../shared/http/auth.middleware.js";
import { validateBody, validateIdParam } from "../../shared/http/validate.js";
import type { EventsController } from "./events.controller.js";
import { addSeatsSchema, createEventSchema, updateEventSchema } from "./events.schemas.js";

/** All event routes require a logged-in user; changes additionally require an admin. */
export function eventsRoutes(controller: EventsController, tokens: TokenVerifier): Router {
  const router = Router();
  router.use(authenticate(tokens));
  router.get("/", controller.listUpcoming);
  router.get("/search", controller.search);
  router.post("/", requireAdmin, validateBody(createEventSchema), controller.create);
  router.put("/:id", requireAdmin, validateIdParam(), validateBody(updateEventSchema), controller.update);
  router.post("/:id/add-seats", requireAdmin, validateIdParam(), validateBody(addSeatsSchema), controller.addSeats);
  router.delete("/:id", requireAdmin, validateIdParam(), controller.delete);
  return router;
}
