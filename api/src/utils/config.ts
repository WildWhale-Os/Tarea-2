import dotenv from "dotenv";
dotenv.config();

function requireEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;
  if (value === undefined) {
    throw new Error(`Variable de entorno requerida no encontrada: ${key}`);
  }
  return value;
}

const config = {
  nodeEnv: requireEnv("NODE_ENV", "development"),
  apiName: requireEnv("API_NAME", "api"),
  apiPort: parseInt(requireEnv("API_PORT", "3001"), 10),
  apiVersion: requireEnv("API_VERSION", "v1"),
  isDev: process.env.NODE_ENV !== "production",

  db: {
    host: requireEnv("DB_HOST", "localhost"),
    port: parseInt(requireEnv("DB_PORT", "5432"), 10),
    name: requireEnv("DB_NAME", "postgres"),
    user: requireEnv("DB_USER", "postgres"),
    password: requireEnv("DB_PASSWORD"),
    poolMax: parseInt(requireEnv("DB_POOL_MAX", "20"), 10),
    ssl: requireEnv("DB_SSL", "false") === "true",
  },

  jwt: {
    accessSecret: requireEnv("JWT_ACCESS_SECRET"),
    refreshSecret: requireEnv("JWT_REFRESH_SECRET"),
    accessExpiration: requireEnv("JWT_ACCESS_EXPIRATION", "15m"),
    refreshExpiration: requireEnv("JWT_REFRESH_EXPIRATION", "7d"),
    issuer: requireEnv("JWT_ISSUER", "api"),
  },

  corsAllowedOrigins: requireEnv(
    "CORS_ALLOWED_ORIGINS",
    "http://localhost:3000",
  )
    .split(",")
    .map((origin) => origin.trim()),

  rateLimit: {
    windowMs: parseInt(requireEnv("RATE_LIMIT_WINDOW_MS", "900000"), 10),
    maxRequests: parseInt(requireEnv("RATE_LIMIT_MAX_REQUESTS", "100"), 10),
  },

  apiKey: requireEnv("API_KEY", ""),
} as const;

export default config;
