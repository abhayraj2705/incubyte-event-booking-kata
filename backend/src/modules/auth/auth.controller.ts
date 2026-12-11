import type { RequestHandler } from "express";
import type { LoginInput, RegisterInput } from "./auth.schemas.js";
import type { AuthService } from "./auth.service.js";

/** HTTP adapter for auth: translates requests to service calls and results to responses. */
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  register: RequestHandler = async (req, res) => {
    const result = await this.auth.register(req.body as RegisterInput);
    res.status(201).json(result);
  };

  login: RequestHandler = async (req, res) => {
    const result = await this.auth.login(req.body as LoginInput);
    res.status(200).json(result);
  };
}
