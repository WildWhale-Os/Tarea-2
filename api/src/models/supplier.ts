import pool from "../utils/database";
import * as queries from "../queries/supplier";
import { Supplier } from "../interfaces/models/supplier";
import { UpsertSupplierInput } from "../schemas/supplier";

export async function getAll(): Promise<Supplier[]> {
  const result = await pool.query(queries.getAll);
  return result.rows[0].data ?? [];
}

export async function getByRut(rut: string): Promise<Supplier | null> {
  const result = await pool.query(queries.getByRut, [rut]);
  return result.rows[0].data ?? null;
}

export async function upsert(data: UpsertSupplierInput): Promise<Supplier> {
  const result = await pool.query(queries.upsert, [
    data.rut,
    data.name,
    data.isCompany,
  ]);
  return result.rows[0].data;
}

export async function remove(rut: string): Promise<Supplier[]> {
  const result = await pool.query(queries.remove, [rut]);
  return result.rows[0].data ?? [];
}
