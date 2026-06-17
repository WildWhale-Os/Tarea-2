import * as SupplierModel from "../models/supplier";
import { NotFoundError } from "../utils/errors";
import { Supplier } from "../interfaces/models/supplier";
import { UpsertSupplierInput } from "../schemas/supplier";
import { formatRut } from "../utils/rut";

export async function getAll(): Promise<Supplier[]> {
  return SupplierModel.getAll();
}

export async function getByRut(rut: string): Promise<Supplier> {
  const formattedRut = formatRut(rut);
  const item = await SupplierModel.getByRut(formattedRut);
  if (!item) throw new NotFoundError("Proveedor");
  return item;
}

export async function upsert(data: UpsertSupplierInput): Promise<Supplier> {
  const formattedRut = formatRut(data.rut);
  return SupplierModel.upsert({
    ...data,
    rut: formattedRut,
  });
}

export async function remove(rut: string): Promise<Supplier[]> {
  const formattedRut = formatRut(rut);
  const existing = await SupplierModel.getByRut(formattedRut);
  if (!existing) throw new NotFoundError("Proveedor");
  return SupplierModel.remove(formattedRut);
}
