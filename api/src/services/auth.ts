import bcrypt from "bcryptjs";
import * as UserModel from "../models/user";
import { generateTokenPair, verifyRefreshToken } from "../utils/jwt";
import { TokenPair, JwtPayload } from "../interfaces/auth";
import { UserPublic } from "../interfaces/models/user";
import { UnauthorizedError } from "../utils/errors";
import logger from "../utils/logger";

const SALT_ROUNDS = 12;

export async function login(email: string, password: string): Promise<TokenPair> {
  const user = await UserModel.getByEmail(email);

  if (!user) {
    await bcrypt.hash(password, SALT_ROUNDS);
    throw new UnauthorizedError("Credenciales inválidas");
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    throw new UnauthorizedError("Credenciales inválidas");
  }

  if (!user.isActive) {
    throw new UnauthorizedError("Credenciales inválidas");
  }

  const tokenPair = generateTokenPair({
    sub: user.id,
    email: user.email,
    role: user.role,
  });

  const refreshHash = await bcrypt.hash(tokenPair.refreshToken, 10);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await UserModel.insertRefreshToken(user.id, refreshHash, expiresAt);

  return tokenPair;
}

export async function refresh(currentRefreshToken: string): Promise<TokenPair> {
  let decoded: JwtPayload;

  try {
    decoded = verifyRefreshToken(currentRefreshToken);
  } catch {
    throw new UnauthorizedError("Refresh token inválido o expirado");
  }

  const activeTokens = await UserModel.getActiveRefreshTokens(decoded.sub);

  let matchedTokenId: string | null = null;
  for (const row of activeTokens) {
    if (await bcrypt.compare(currentRefreshToken, row.tokenHash)) {
      matchedTokenId = row.id;
      break;
    }
  }

  if (!matchedTokenId) {
    logger.error(
      { userId: decoded.sub },
      "Posible robo de refresh token: reuso de token revocado",
    );
    await UserModel.revokeAllRefreshTokens(decoded.sub);
    throw new UnauthorizedError("Refresh token inválido");
  }

  await UserModel.revokeRefreshToken(matchedTokenId);

  const user = await UserModel.getById(decoded.sub);
  if (!user) throw new UnauthorizedError("Usuario no encontrado");

  const newTokenPair = generateTokenPair({
    sub: user.id,
    email: user.email,
    role: user.role,
  });

  const newRefreshHash = await bcrypt.hash(newTokenPair.refreshToken, 10);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await UserModel.insertRefreshToken(user.id, newRefreshHash, expiresAt);

  return newTokenPair;
}

export async function me(userId: string): Promise<UserPublic> {
  const user = await UserModel.getById(userId);
  if (!user) throw new UnauthorizedError("Usuario no encontrado");
  return user;
}
