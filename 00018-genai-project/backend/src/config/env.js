import dotenv from "dotenv";

dotenv.config();

const required = ["MONGODB_URI", "ACCESS_TOKEN_SECRET", "REFRESH_TOKEN_SECRET", 'GROQ_API_KEY'];
const missing = required.filter((key) => !process.env[key]?.trim());

if (missing.length > 0) {
  throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
}

for (const key of ["ACCESS_TOKEN_SECRET", "REFRESH_TOKEN_SECRET"]) {
  if (process.env[key].length < 32) {
    throw new Error(`${key} must contain at least 32 characters`);
  }
}

if (process.env.ACCESS_TOKEN_SECRET === process.env.REFRESH_TOKEN_SECRET) {
  throw new Error("Access and refresh token secrets must be different");
}

const port = Number(process.env.PORT ?? 5000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

const nodeEnv = process.env.NODE_ENV ?? "development";
if (!["development", "production", "test"].includes(nodeEnv)) {
  throw new Error("NODE_ENV must be development, production, or test");
}

/**
 * Validated runtime configuration shared by the API.
 * @type {Readonly<{mongodbUri: string, port: number, nodeEnv: string, accessTokenSecret: string, refreshTokenSecret: string, GROQ_API_KEY: string}>}
 */
export const env = Object.freeze({
  mongodbUri: process.env.MONGODB_URI,
  port,
  nodeEnv,
  accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
  refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET,
  GROQ_API_KEY: process.env.GROQ_API_KEY,
  TAVILY_URL: process.env.TAVILY_URL,
  COHERE_API_KEY: process.env.COHERE_API_KEY
});

export const config = env;
