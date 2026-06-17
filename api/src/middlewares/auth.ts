import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";
import type { UserRole } from "../interfaces/response";
import config from "../utils/config";
import logger from "../utils/logger";

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      data: null,
      error: "Token de autenticación no proporcionado",
    });
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
    next();
  } catch (err: unknown) {
    const message =
      err instanceof Error && err.name === "TokenExpiredError"
        ? "Token expirado"
        : "Token inválido";

    logger.warn({ ip: req.ip }, `Autenticación fallida: ${message}`);

    res.status(401).json({
      success: false,
      data: null,
      error: message,
    });
  }
}

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        data: null,
        error: "No autenticado",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.warn(
        { userId: req.user.sub, role: req.user.role, required: allowedRoles },
        "Acceso denegado por rol insuficiente",
      );
      res.status(403).json({
        success: false,
        data: null,
        error: "No tiene permisos para acceder a este recurso",
      });
      return;
    }

    next();
  };
}

export function apiKeyAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const apiKey = req.headers["x-api-key"] as string;

  if (!apiKey || apiKey !== config.apiKey) {
    logger.warn({ ip: req.ip }, "API Key inválida o ausente");
    res.status(401).json({
      success: false,
      data: null,
      error: "API key inválida",
    });
    return;
  }

  next();
}
