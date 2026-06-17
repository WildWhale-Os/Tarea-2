import pool from "../utils/database";
import * as queries from "../queries/entity";
import { Entity } from "../interfaces/models/entity";

export interface UpsertEntityInput {
  rut: string;
  name: string;
  isCompany: boolean;
}

export async function getByRut(rut: string): Promise<Entity | null> {
  const result = await pool.query(queries.getByRut, [rut]);
  return result.rows[0].data ?? null;
}

export async function upsert(data: UpsertEntityInput): Promise<Entity> {
  const result = await pool.query(queries.upsert, [
    data.rut,
    data.name,
    data.isCompany,
  ]);
  return result.rows[0].data;
}

export async function remove(rut: string): Promise<Entity | null> {
  const result = await pool.query(queries.remove, [rut]);
  return result.rows[0].data ?? null;
}
