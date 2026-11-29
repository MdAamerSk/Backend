import { Router } from "express";
import { createAuthRouter } from "./auth.routes.js";

const router = Router();

/**
 * Mounts versioned API feature routes.
 * @returns {Router} Configured API router.
 */
export function createApiRouter() {
  router.use("/auth", createAuthRouter());
  return router;
}
