import * as AdvisorModel from "../models/advisor";
import { NotFoundError } from "../utils/errors";
import { Advisor } from "../interfaces/models/advisor";
import { UpsertAdvisorInput } from "../schemas/advisor";
import { formatRut } from "../utils/rut";

export async function getAll(): Promise<Advisor[]> {
  return AdvisorModel.getAll();
}

export async function getByRut(rut: string): Promise<Advisor> {
  const formattedRut = formatRut(rut);
  const item = await AdvisorModel.getByRut(formattedRut);
  if (!item) throw new NotFoundError("Asesor");
  return item;
}

export async function upsert(data: UpsertAdvisorInput): Promise<Advisor> {
  const formattedRut = formatRut(data.rut);
  return AdvisorModel.upsert({
    ...data,
    rut: formattedRut,
  });
}

export async function remove(rut: string): Promise<Advisor[]> {
  const formattedRut = formatRut(rut);
  const existing = await AdvisorModel.getByRut(formattedRut);
  if (!existing) throw new NotFoundError("Asesor");
  return AdvisorModel.remove(formattedRut);
}
