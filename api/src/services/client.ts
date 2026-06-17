import * as ClientModel from "../models/client";
import { NotFoundError } from "../utils/errors";
import { Client } from "../interfaces/models/client";
import { UpsertClientInput } from "../schemas/client";
import { formatRut } from "../utils/rut";

export async function getAll(): Promise<Client[]> {
  return ClientModel.getAll();
}

export async function getByRut(rut: string): Promise<Client> {
  const formattedRut = formatRut(rut);
  const item = await ClientModel.getByRut(formattedRut);
  if (!item) throw new NotFoundError("Cliente");
  return item;
}

export async function upsert(data: UpsertClientInput): Promise<Client> {
  const formattedRut = formatRut(data.rut);
  return ClientModel.upsert({
    ...data,
    rut: formattedRut,
  });
}

export async function remove(rut: string): Promise<Client[]> {
  const formattedRut = formatRut(rut);
  const existing = await ClientModel.getByRut(formattedRut);
  if (!existing) throw new NotFoundError("Cliente");
  return ClientModel.remove(formattedRut);
}
