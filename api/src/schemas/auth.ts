import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("El email no es válido").max(255).trim().toLowerCase(),
  password: z.string().min(1, "La contraseña es requerida"),
});

export type LoginInput = z.infer<typeof loginSchema>;
