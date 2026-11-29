/**
 * Sends a standard success response.
 * @param {import("express").Response} res Express response.
 * @param {number} statusCode HTTP status code.
 * @param {string} message Response message.
 * @param {unknown} data Response payload.
 * @returns {import("express").Response} The sent response.
 */
export function sendSuccess(res, statusCode, message, data) {
  return res.status(statusCode).json({ success: true, message, data });
}
