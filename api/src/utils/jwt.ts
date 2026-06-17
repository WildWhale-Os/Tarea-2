import jwt from "jsonwebtoken";
import crypto from "crypto";
import config from "./config";
import { JwtPayload, TokenPair } from "../interfaces/auth";

const { jwt: jwtConfig } = config;

export function generateTokenPair(
  payload: Omit<JwtPayload, "iat" | "exp" | "iss" | "jti">,
): TokenPair {
  const accessTokenId = crypto.randomUUID();
  const refreshTokenId = crypto.randomUUID();

  const accessToken = jwt.sign(
    { ...payload, jti: accessTokenId },
    jwtConfig.accessSecret,
    {
      expiresIn: jwtConfig.accessExpiration,
      issuer: jwtConfig.issuer,
      subject: payload.sub,
      algorithm: "HS256",
    } as jwt.SignOptions,
  );

  const refreshToken = jwt.sign(
    { sub: payload.sub, jti: refreshTokenId },
    jwtConfig.refreshSecret,
    {
      expiresIn: jwtConfig.refreshExpiration,
      issuer: jwtConfig.issuer,
      subject: payload.sub,
      algorithm: "HS256",
    } as jwt.SignOptions,
  );

  return { accessToken, refreshToken };
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, jwtConfig.accessSecret, {
    issuer: jwtConfig.issuer,
    algorithms: ["HS256"],
  }) as JwtPayload;
}

export function verifyRefreshToken(token: string): JwtPayload {
  return jwt.verify(token, jwtConfig.refreshSecret, {
    issuer: jwtConfig.issuer,
    algorithms: ["HS256"],
  }) as JwtPayload;
}
