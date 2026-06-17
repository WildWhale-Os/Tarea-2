import express from "express";
import cookieParser from "cookie-parser";
import hpp from "hpp";
import config from "./utils/config";
import pool from "./utils/database";
import { securityHeaders } from "./middlewares/securityHeaders";
import { corsMiddleware } from "./middlewares/cors";
import { generalLimiter } from "./middlewares/rateLimiter";
import { requestLogger } from "./middlewares/requestLogger";
import { errorHandler } from "./middlewares/errorHandler";
import { notFoundHandler } from "./middlewares/notFoundHandler";
import router from "./routers/index";

const app = express();

app.set("trust proxy", 1);

app.use(securityHeaders);
app.use(corsMiddleware);
app.use(generalLimiter);
app.use(hpp());

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: false, limit: "10kb" }));
app.use(cookieParser());

app.use(requestLogger);

app.get("/health", async (_req, res) => {
  try {
    const client = await pool.connect();
    await client.query("SELECT 1");
    client.release();

    res.status(200).json({
      status: "ok",
      service: config.apiName,
      version: config.apiVersion,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      db: "connected",
    });
  } catch {
    res.status(503).json({
      status: "error",
      service: config.apiName,
      timestamp: new Date().toISOString(),
      db: "disconnected",
    });
  }
});

app.use(`/api/${config.apiVersion}`, router);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
