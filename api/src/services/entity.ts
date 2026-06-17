import * as EntityModel from "../models/entity";
import { NotFoundError } from "../utils/errors";
import { Entity } from "../interfaces/models/entity";
import { formatRut } from "../utils/rut";

export interface UpsertEntityInput {
  rut: string;
  name: string;
  isCompany: boolean;
}

/**
 * Obtiene una entidad por su ID (RUT).
 * Valida y formatea el RUT antes de consultar.
 */
export async function getById(rut: string): Promise<Entity> {
  const formattedRut = formatRut(rut);
  const item = await EntityModel.getByRut(formattedRut);
  if (!item) throw new NotFoundError("Entidad");
  return item;
}

/**
 * Inserta o actualiza una entidad base.
 * Valida y formatea el RUT.
 */
export async function upsert(data: UpsertEntityInput): Promise<Entity> {
  const formattedRut = formatRut(data.rut);
  return EntityModel.upsert({
    ...data,
    rut: formattedRut,
  });
}

/**
 * Elimina (soft-delete) una entidad base y sus roles asociados.
 * Retorna la entidad eliminada.
 */
export async function remove(rut: string): Promise<Entity> {
  const formattedRut = formatRut(rut);
  const existing = await EntityModel.getByRut(formattedRut);
  if (!existing) throw new NotFoundError("Entidad");
  
  const deleted = await EntityModel.remove(formattedRut);
  if (!deleted) throw new NotFoundError("Entidad");
  return deleted;
}
