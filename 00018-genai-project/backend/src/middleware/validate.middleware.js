import { validationResult } from "express-validator";
import { AppError } from "../utils/AppError.js";

/**
 * Rejects requests containing validator errors.
 * @type {import("express").RequestHandler}
 * @throws {AppError} With field errors when validation fails.
 */
export function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const fieldErrors = result.array().map((error) => ({
    field: error.path,
    message: error.msg,
  }));
  return next(new AppError(422, "Validation failed", fieldErrors));
}
