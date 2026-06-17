import { z } from 'zod'
import { rutValidator } from '@/utils/rutValidator'

export const entitySchema = z.object({
  rut: z
    .string()
    .min(1, 'El RUT es requerido')
    .trim()
    .refine(rutValidator, { message: 'El RUT ingresado no es válido' }),
  name: z
    .string()
    .min(1, 'El nombre es requerido')
    .max(255)
    .trim(),
  isCompany: z.boolean(),
})

export type EntityFormData = z.infer<typeof entitySchema>
