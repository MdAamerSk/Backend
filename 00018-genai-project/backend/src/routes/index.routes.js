import { Router } from "express";
import { createAuthRouter } from "./auth.routes.js";
import conversationRoutes from './conversation.routes.js'

const router = Router();

/**
 * Mounts versioned API feature routes.
 * @returns {Router} Configured API router.
 */
export function createApiRouter() {
  router.use("/auth", createAuthRouter());
  router.use("/conversation", conversationRoutes)
  return router;
}
