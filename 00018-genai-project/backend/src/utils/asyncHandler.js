/**
 * Wraps an Express handler and forwards rejected promises to error middleware.
 * @param {import("express").RequestHandler} handler Express request handler.
 * @returns {import("express").RequestHandler} A rejection-safe request handler.
 */
export function asyncHandler(handler) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
