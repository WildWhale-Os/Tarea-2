import pool from "../utils/database";
import * as queries from "../queries/user";
import { User, UserPublic } from "../interfaces/models/user";

export async function getByEmail(email: string): Promise<(User & { passwordHash: string }) | null> {
  const result = await pool.query(queries.getByEmail, [email]);
  return result.rows[0].data ?? null;
}

export async function getById(id: string): Promise<UserPublic | null> {
  const result = await pool.query(queries.getById, [id]);
  return result.rows[0].data ?? null;
}

export async function insertRefreshToken(
  userId: string,
  tokenHash: string,
  expiresAt: Date,
): Promise<void> {
  await pool.query(queries.insertRefreshToken, [userId, tokenHash, expiresAt]);
}

export async function getActiveRefreshTokens(
  userId: string,
): Promise<Array<{ id: string; tokenHash: string }>> {
  const result = await pool.query(queries.getActiveRefreshTokens, [userId]);
  return result.rows[0].data ?? [];
}

export async function revokeRefreshToken(tokenId: string): Promise<void> {
  await pool.query(queries.revokeRefreshToken, [tokenId]);
}

export async function revokeAllRefreshTokens(userId: string): Promise<void> {
  await pool.query(queries.revokeAllRefreshTokens, [userId]);
}

export async function blacklistToken(
  jti: string,
  userId: string,
  expiresAt: Date,
): Promise<void> {
  await pool.query(queries.blacklistToken, [jti, userId, expiresAt]);
}
