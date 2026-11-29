import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

/**
 * Creates a short-lived access token.
 * @param {{ id: string, email: string }} user Token subject data.
 * @returns {string} Signed access token.
 */
export function createAccessToken(user) {
  return jwt.sign(user, config.accessTokenSecret, {
    expiresIn: "15m",
    jwtid: randomUUID(),
  });
}

/**
 * Creates a seven-day refresh token.
 * @param {{ id: string, email: string }} user Token subject data.
 * @returns {string} Signed refresh token.
 */
export function createRefreshToken(user) {
  return jwt.sign(user, config.refreshTokenSecret, {
    expiresIn: "7d",
    jwtid: randomUUID(),
  });
}

/**
 * Verifies an access token.
 * @param {string} token Signed access token.
 * @returns {jwt.JwtPayload | string} Verified payload.
 * @throws {jwt.JsonWebTokenError} When the token is invalid or expired.
 */
export function verifyAccessToken(token) {
  return jwt.verify(token, config.accessTokenSecret);
}

/**
 * Verifies a refresh token.
 * @param {string} token Signed refresh token.
 * @returns {jwt.JwtPayload | string} Verified payload.
 * @throws {jwt.JsonWebTokenError} When the token is invalid or expired.
 */
export function verifyRefreshToken(token) {
  return jwt.verify(token, config.refreshTokenSecret);
}
