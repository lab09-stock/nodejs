import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().min(3, { message: "O nome da categoria deve ter pelo menos 3 caracteres" }),
  description: z
    .string()
    .max(200, { message: "A descrição não pode exceder 200 caracteres" })
    .optional(),
});
