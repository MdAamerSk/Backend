import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError.js";

/**
 * Converts application, database, and token errors into the shared error envelope.
 * @type {import("express").ErrorRequestHandler}
 * @throws {Error} For errors received after response headers have been sent.
 */
export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error);

  /** @type {number} */
  let statusCode = 500;
  /** @type {string} */
  let message = "Internal server error";
  /** @type {Array<{field: string, message: string}>} */
  let errors = [];

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    errors = error.errors;
  } else if (error?.code === 11000) {
    const field = Object.keys(error.keyPattern ?? error.keyValue ?? {})[0] ?? "unknown";
    statusCode = 409;
    message = "A record with this value already exists";
    errors = [{ field, message: `${field} is already in use` }];
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = "Invalid value";
    errors = [{ field: error.path, message: `Invalid ${error.path}` }];
  } else if (
    error instanceof jwt.JsonWebTokenError ||
    error instanceof jwt.TokenExpiredError
  ) {
    statusCode = 401;
    message = "Invalid or expired token";
  } else {
    console.error("Unhandled request error:", error);
  }

  /** @type {import("../types/api.js").ApiError} */
  const response = {
    success: false,
    message,
    errors,
    ...(process.env.NODE_ENV === "production" ? {} : { stack: error?.stack }),
  };
  return res.status(statusCode).json(response);
}
