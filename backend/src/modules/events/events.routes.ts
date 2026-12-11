import { Router } from "express";
import type { TokenVerifier } from "../auth/tokenIssuer.js";
import { authenticate, requireAdmin } from "../../shared/http/auth.middleware.js";
import { validateBody } from "../../shared/http/validate.js";
import type { EventsController } from "./events.controller.js";
import { createEventSchema } from "./events.schemas.js";

/** All event routes require a logged-in user; changes additionally require an admin. */
export function eventsRoutes(controller: EventsController, tokens: TokenVerifier): Router {
  const router = Router();
  router.use(authenticate(tokens));
  router.get("/", controller.listUpcoming);
  router.post("/", requireAdmin, validateBody(createEventSchema), controller.create);
  return router;
}
