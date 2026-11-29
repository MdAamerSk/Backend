import { UserModel } from "../models/user.model.js";

/**
 * Creates and persists a user.
 * @param {{ name: string, email: string, password: string }} input User registration data.
 * @returns {Promise<import("mongoose").Document | null>} The persisted user document.
 * @throws {Error} When persistence fails.
 */
export async function createUser(input) {
  return new UserModel(input).save();
}

/**
 * Finds a user by normalized email and selects authentication fields.
 * @param {string} email Normalized email address.
 * @returns {Promise<import("mongoose").Document | null>} The matching user, if any.
 * @throws {Error} When the database query fails.
 */
export async function findUserByEmail(email) {
  return UserModel.findOne({ email }).select("+password +refreshToken");
}

/**
 * Finds a user by ID without selecting private authentication fields.
 * @param {string} id User identifier.
 * @returns {Promise<import("mongoose").Document | null>} The matching user, if any.
 * @throws {Error} When the database query fails.
 */
export async function findUserById(id) {
  return UserModel.findById(id);
}

/**
 * Finds a user by ID and includes the persisted refresh token.
 * @param {string} id User identifier.
 * @returns {Promise<import("mongoose").Document | null>} The matching user, if any.
 * @throws {Error} When the database query fails.
 */
export async function findUserByIdWithRefreshToken(id) {
  return UserModel.findById(id).select("+refreshToken");
}

/**
 * Stores the user's current refresh token.
 * @param {string} id User identifier.
 * @param {string} refreshToken Newly issued refresh token.
 * @returns {Promise<import("mongoose").Document | null>} The updated user, if any.
 * @throws {Error} When persistence fails.
 */
export async function updateRefreshToken(id, refreshToken) {
  return UserModel.findByIdAndUpdate(
    id,
    { refreshToken },
    { new: true, runValidators: true },
  ).select("+refreshToken");
}

/**
 * Invalidates the user's persisted refresh token.
 * @param {string} id User identifier.
 * @returns {Promise<import("mongoose").Document | null>} The updated user, if any.
 * @throws {Error} When persistence fails.
 */
export async function clearRefreshToken(id) {
  return UserModel.findByIdAndUpdate(
    id,
    { refreshToken: null },
    { new: true, runValidators: true },
  );
}
