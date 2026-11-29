import { Router } from "express";
import {
  getCurrentUser,
  login,
  logout,
  refresh,
  register,
} from "../controller/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { loginValidator, registerValidator } from "../validators/auth.validator.js";

const router = Router();

/**
 * Registers the authentication endpoint handlers.
 * @returns {Router} Configured authentication router.
 */
export function createAuthRouter() {
  router.post("/register", registerValidator, validate, asyncHandler(register));
  router.post("/login", loginValidator, validate, asyncHandler(login));
  router.post("/refresh", asyncHandler(refresh));
  router.post("/logout", asyncHandler(logout));
  router.get("/me", asyncHandler(requireAuth), asyncHandler(getCurrentUser));
  return router;
}
