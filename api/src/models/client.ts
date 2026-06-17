import pool from "../utils/database";
import * as queries from "../queries/client";
import { Client } from "../interfaces/models/client";
import { UpsertClientInput } from "../schemas/client";

export async function getAll(): Promise<Client[]> {
  const result = await pool.query(queries.getAll);
  return result.rows[0].data ?? [];
}

export async function getByRut(rut: string): Promise<Client | null> {
  const result = await pool.query(queries.getByRut, [rut]);
  return result.rows[0].data ?? null;
}

export async function upsert(data: UpsertClientInput): Promise<Client> {
  const result = await pool.query(queries.upsert, [
    data.rut,
    data.name,
    data.isCompany,
  ]);
  return result.rows[0].data;
}

export async function remove(rut: string): Promise<Client[]> {
  const result = await pool.query(queries.remove, [rut]);
  return result.rows[0].data ?? [];
}
