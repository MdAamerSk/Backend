import { AppError } from "../utils/AppError.js";

/**
 * Forwards an application 404 error for unmatched routes.
 * @type {import("express").RequestHandler}
 * @throws {AppError} Always, with HTTP status 404.
 */
export function notFound(req, _res, next) {
  return next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}
