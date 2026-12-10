import "dotenv/config";

/**
 * Reads a required environment variable, failing fast at startup instead of
 * letting a missing value surface later as a confusing runtime error.
 */
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

const isTest = process.env.NODE_ENV === "test";

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 5000),
  // Tests always use a separate database so they can wipe it freely.
  mongoUri: isTest ? required("MONGO_URI_TEST") : required("MONGO_URI"),
  jwtSecret: required("JWT_SECRET"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "1d",
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
} as const;
