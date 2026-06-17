import pino from "pino";
import config from "./config";

const logger = pino({
  level: config.isDev ? "debug" : "info",
  transport: config.isDev
    ? {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:yyyy-mm-dd HH:MM:ss",
          ignore: "pid,hostname",
        },
      }
    : undefined,
  base: {
    service: config.apiName,
    env: config.nodeEnv,
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => ({ level: label }),
  },
  redact: {
    paths: [
      "req.headers.authorization",
      "req.body.password",
      "*.password",
      "*.token",
      "*.refreshToken",
      "*.passwordHash",
    ],
  },
});

export default logger;
