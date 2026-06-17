import { z } from "zod";
import { validateRut, formatRut } from "../utils/rut";

export const upsertSupplierSchema = z.object({
  rut: z
    .string()
    .min(1, "El RUT es requerido")
    .max(20)
    .trim()
    .refine(validateRut, { message: "El RUT ingresado no es un RUT chileno válido" })
    .transform(formatRut),
  name: z.string().min(1, "El nombre es requerido").max(255).trim(),
  isCompany: z.boolean({ message: "isCompany es requerido" }),
});

export type UpsertSupplierInput = z.infer<typeof upsertSupplierSchema>;
