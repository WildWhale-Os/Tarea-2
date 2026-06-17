import pool from "../utils/database";
import * as queries from "../queries/advisor";
import { Advisor } from "../interfaces/models/advisor";
import { UpsertAdvisorInput } from "../schemas/advisor";

export async function getAll(): Promise<Advisor[]> {
  const result = await pool.query(queries.getAll);
  return result.rows[0].data ?? [];
}

export async function getByRut(rut: string): Promise<Advisor | null> {
  const result = await pool.query(queries.getByRut, [rut]);
  return result.rows[0].data ?? null;
}

export async function upsert(data: UpsertAdvisorInput): Promise<Advisor> {
  const result = await pool.query(queries.upsert, [
    data.rut,
    data.name,
    data.isCompany,
  ]);
  return result.rows[0].data;
}

export async function remove(rut: string): Promise<Advisor[]> {
  const result = await pool.query(queries.remove, [rut]);
  return result.rows[0].data ?? [];
}
