import jwt from "jsonwebtoken";
import {
  clearRefreshToken,
  createUser,
  findUserByEmail,
  findUserByIdWithRefreshToken,
  updateRefreshToken,
} from "../DAO/user.dao.js";
import { config } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  createAccessToken,
  createRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";

const refreshCookieOptions = {
  httpOnly: true,
  secure: config.nodeEnv === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/api/v1/auth",
};

const refreshCookieClearOptions = {
  httpOnly: refreshCookieOptions.httpOnly,
  secure: refreshCookieOptions.secure,
  sameSite: refreshCookieOptions.sameSite,
  path: refreshCookieOptions.path,
};

/**
 * Maps a user document to fields safe for clients.
 * @param {import("mongoose").Document} user User document.
 * @returns {{id: string, name: string, email: string}} Public user data.
 */
function toPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };
}

/**
 * Creates and persists a new account, then issues an access token and refresh cookie.
 * @type {import("express").RequestHandler}
 * @throws {AppError} When the email address is already registered.
 */
export async function register(req, res) {
  const user = await createUser({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
  });
  const tokenSubject = { id: user._id.toString(), email: user.email };
  const accessToken = createAccessToken(tokenSubject);
  const refreshToken = createRefreshToken(tokenSubject);
  await updateRefreshToken(user._id.toString(), refreshToken);
  res.cookie("refreshToken", refreshToken, refreshCookieOptions);
  return sendSuccess(res, 201, "Registration successful", {
    user: toPublicUser(user),
    accessToken,
  });
}

/**
 * Authenticates credentials and issues a token pair.
 * @type {import("express").RequestHandler}
 * @throws {AppError} With the same message for unknown users and incorrect passwords.
 */
export async function login(req, res) {
  const user = await findUserByEmail(req.body.email);
  if (!user || !(await user.comparePassword(req.body.password))) {
    throw new AppError(401, "Invalid credentials");
  }

  const tokenSubject = { id: user._id.toString(), email: user.email };
  const accessToken = createAccessToken(tokenSubject);
  const refreshToken = createRefreshToken(tokenSubject);
  await updateRefreshToken(user._id.toString(), refreshToken);
  res.cookie("refreshToken", refreshToken, refreshCookieOptions);
  return sendSuccess(res, 200, "Login successful", {
    user: toPublicUser(user),
    accessToken,
  });
}

/**
 * Verifies the cookie against the stored token and rotates the token pair.
 * @type {import("express").RequestHandler}
 * @throws {AppError} When the refresh session is missing, invalid, or revoked.
 */
export async function refresh(req, res) {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) throw new AppError(401, "Invalid refresh token");

  const payload = verifyRefreshToken(refreshToken);
  if (typeof payload === "string" || typeof payload.id !== "string") {
    throw new AppError(401, "Invalid refresh token");
  }

  const user = await findUserByIdWithRefreshToken(payload.id);
  if (!user || user.refreshToken !== refreshToken) {
    throw new AppError(401, "Invalid refresh token");
  }

  const tokenSubject = { id: user._id.toString(), email: user.email };
  const accessToken = createAccessToken(tokenSubject);
  const nextRefreshToken = createRefreshToken(tokenSubject);
  await updateRefreshToken(user._id.toString(), nextRefreshToken);
  res.cookie("refreshToken", nextRefreshToken, refreshCookieOptions);
  return sendSuccess(res, 200, "Session refreshed", {
    user: toPublicUser(user),
    accessToken,
  });
}

/**
 * Invalidates the matching stored refresh session and clears its cookie.
 * @type {import("express").RequestHandler}
 */
export async function logout(req, res) {
  const refreshToken = req.cookies?.refreshToken;
  if (refreshToken) {
    const decoded = jwt.decode(refreshToken);
    if (decoded && typeof decoded === "object" && typeof decoded.id === "string") {
      const user = await findUserByIdWithRefreshToken(decoded.id);
      if (user?.refreshToken === refreshToken) {
        await clearRefreshToken(user._id.toString());
      }
    }
  }

  res.clearCookie("refreshToken", refreshCookieClearOptions);
  return sendSuccess(res, 200, "Logout successful", {});
}

/**
 * Returns the authenticated user's public profile.
 * @type {import("express").RequestHandler}
 */
export async function getCurrentUser(req, res) {
  return sendSuccess(res, 200, "Authenticated user retrieved", {
    user: toPublicUser(req.user),
  });
}
