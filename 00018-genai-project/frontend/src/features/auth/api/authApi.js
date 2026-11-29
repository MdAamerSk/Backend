import axios from "axios";

const http = axios.create({
  baseURL: "/api/v1/auth",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

let refreshRequest;

/**
 * Registers a Samvaad account.
 * @param {{name: string, email: string, password: string}} credentials Registration data.
 * @returns {Promise<{user: object, accessToken: string}>} Authenticated session.
 */
export async function registerAccount(credentials) {
  try{
    const response = await http.post("/register", credentials);
  return response.data.data;
  }catch(err){
    console.error(err)
  }
}

/**
 * Signs in to an existing account.
 * @param {{email: string, password: string}} credentials Login data.
 * @returns {Promise<{user: object, accessToken: string}>} Authenticated session.
 */
export async function loginAccount(credentials) {
  const response = await http.post("/login", credentials);
  return response.data.data;
}

/**
 * Rotates the current cookie-backed session.
 * @returns {Promise<{user: object, accessToken: string}>} Refreshed session.
 */
export async function refreshSession() {
  if (!refreshRequest) {
    refreshRequest = http
      .post("/refresh")
      .then((response) => response.data.data)
      .finally(() => {
        refreshRequest = undefined;
      });
  }
  return refreshRequest;
}

/**
 * Retrieves the signed-in user's profile.
 * @param {string} accessToken Bearer access token.
 * @returns {Promise<{user: object}>} Current user data.
 */
export async function getCurrentUser(accessToken) {
  const response = await http.get("/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return response.data.data;
}

/**
 * Signs out and invalidates the cookie-backed session.
 * @returns {Promise<void>} Resolves after the server clears the session.
 */
export async function logoutAccount() {
  await http.post("/logout");
}
