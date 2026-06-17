import { Request, Response, NextFunction } from "express";
import * as AuthService from "../services/auth";
import * as UserModel from "../models/user";
import { sendResponse } from "../utils/sendResponse";

function setRefreshTokenCookie(res: Response, refreshToken: string): void {
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/auth/refresh",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email, password } = req.body;
    const tokens = await AuthService.login(email, password);

    setRefreshTokenCookie(res, tokens.refreshToken);
    sendResponse(req, res, { accessToken: tokens.accessToken }, 200);
  } catch (err) {
    next(err);
  }
}

export async function refresh(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const refreshToken = req.cookies?.refreshToken as string;

    if (!refreshToken) {
      res.status(401).json({
        success: false,
        data: null,
        error: "Refresh token no proporcionado",
      });
      return;
    }

    const tokens = await AuthService.refresh(refreshToken);

    setRefreshTokenCookie(res, tokens.refreshToken);
    sendResponse(req, res, { accessToken: tokens.accessToken }, 200);
  } catch (err) {
    next(err);
  }
}

export async function logout(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = req.user!;

    if (user.jti && user.exp) {
      await UserModel.blacklistToken(
        user.jti,
        user.sub,
        new Date(user.exp * 1000),
      );
    }

    await UserModel.revokeAllRefreshTokens(user.sub);

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/auth/refresh",
    });

    sendResponse(req, res, { message: "Sesión cerrada correctamente" }, 200);
  } catch (err) {
    next(err);
  }
}

export async function me(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await AuthService.me(req.user!.sub);
    sendResponse(req, res, user, 200);
  } catch (err) {
    next(err);
  }
}
