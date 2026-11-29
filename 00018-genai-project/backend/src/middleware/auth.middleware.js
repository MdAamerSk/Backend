import { findUserById } from "../DAO/user.dao.js";
import { AppError } from "../utils/AppError.js";
import { verifyAccessToken } from "../utils/jwt.js";

/**
 * Requires a valid bearer access token and attaches its current user.
 * @type {import("express").RequestHandler}
 * @throws {AppError} When the authorization header is missing or invalid.
 */
export async function requireAuth(req, _res, next) {
  const authorization = req.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return next(new AppError(401, "Authentication required"));
  }

  const token = authorization.slice("Bearer ".length).trim();
  if (!token) return next(new AppError(401, "Authentication required"));

  const payload = verifyAccessToken(token);
  if (typeof payload === "string" || typeof payload.id !== "string") {
    return next(new AppError(401, "Invalid access token"));
  }

  const user = await findUserById(payload.id);
  if (!user) return next(new AppError(401, "Invalid access token"));
  req.user = user;
  return next();
}
