import rateLimit from "express-rate-limit";
import config from "../utils/config";

export const generalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    error: "Demasiadas peticiones. Intente nuevamente más tarde.",
  },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    error: "Demasiados intentos de autenticación. Intente en 15 minutos.",
  },
  skipSuccessfulRequests: true,
});
