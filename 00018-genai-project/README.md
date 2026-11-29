# Samvaad

Samvaad is an authentication-only foundation for a future multi-provider AI chat application. It contains a React/Vite client and an Express/MongoDB API for account creation, sign-in, session refresh, sign-out, and the current-user profile.

The sign-in and create-account UI were designed in [Google Stitch](https://stitch.withgoogle.com/projects/15797737688773036803) (project `15797737688773036803`). The interface uses a warm neutral canvas, precise borders, generous spacing, and a restrained indigo accent.

## Requirements

- Node.js 20+
- MongoDB

## Install and configure

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Set `MONGODB_URI`, `ACCESS_TOKEN_SECRET`, and `REFRESH_TOKEN_SECRET` in `backend/.env`. Use separate, randomly generated secrets of at least 32 characters.

Then install the client dependencies:

```powershell
cd ..\frontend
npm install
```

Start both development servers from the repository root:

```powershell
npm install
npm run dev
```

The API listens on `http://localhost:5000`; Vite serves the client on `http://localhost:5173` and proxies `/api` to the API. The Vite proxy avoids the need for CORS configuration. To run either server independently, use `npm run dev --prefix backend` or `npm run dev --prefix frontend`.

Build both applications from the root with `npm run build`.

## Vite proxy

`frontend/vite.config.js` proxies API requests to the local backend:

```js
server: {
  proxy: {
    "/api": {
      target: "http://localhost:5000",
      changeOrigin: true
    }
  }
}
```

The target can be overridden with the `VITE_API_PROXY_TARGET` environment variable.

## Authentication API

All endpoints are under `/api/v1/auth`. Success responses use `{ "success": true, "message": "...", "data": {} }`; failures use `{ "success": false, "message": "...", "errors": [] }`. Validation failures contain `{ "field", "message" }` entries in `errors`.

### Register — `POST /register`

Request:

```json
{ "name": "Sam Rivera", "email": "sam@example.com", "password": "securepass1" }
```

Response (`201`; also sets an httpOnly refresh-token cookie):

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": { "id": "665f...", "name": "Sam Rivera", "email": "sam@example.com" },
    "accessToken": "<access-token>"
  }
}
```

### Login — `POST /login`

Request:

```json
{ "email": "sam@example.com", "password": "securepass1" }
```

Response (`200`; also sets the refresh-token cookie):

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": "665f...", "name": "Sam Rivera", "email": "sam@example.com" },
    "accessToken": "<access-token>"
  }
}
```

### Refresh — `POST /refresh`

Send the httpOnly cookie automatically. The server verifies it against the persisted session, rotates the token pair, and resets the cookie.

```json
{
  "success": true,
  "message": "Session refreshed",
  "data": {
    "user": { "id": "665f...", "name": "Sam Rivera", "email": "sam@example.com" },
    "accessToken": "<new-access-token>"
  }
}
```

### Logout — `POST /logout`

Send the httpOnly cookie automatically. The stored refresh token is invalidated and the cookie is cleared.

```json
{ "success": true, "message": "Logout successful", "data": {} }
```

### Current user — `GET /me`

Send `Authorization: Bearer <access-token>`.

```json
{
  "success": true,
  "message": "Authenticated user retrieved",
  "data": { "user": { "id": "665f...", "name": "Sam Rivera", "email": "sam@example.com" } }
}
```

## Project layout

- `backend/` — Express API, Mongoose user model, DAO, controllers, validators, and middleware.
- `frontend/` — Vite + React client. The Auth feature is separated into `api/`, `state/`, `hooks/`, and `ui/`.
