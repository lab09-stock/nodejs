import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().trim().min(1, { message: "O nome é obrigatório" }),
  sku: z.string().trim().min(1, { message: "O SKU é obrigatório" }),
  description: z
    .string()
    .max(500, { message: "A descrição não pode exceder 500 caracteres" })
    .optional(),
  price: z.number().positive({ message: "O preço deve ser maior que zero" }),
  minStock: z
    .number()
    .int({ message: "O estoque mínimo deve ser um número inteiro" })
    .nonnegative({ message: "O estoque mínimo não pode ser negativo" }),
  categoryId: z.string().trim().min(1, { message: "A categoria é obrigatória" }),
});

export const listProductsQuerySchema = z.object({
  status: z.enum(["active", "inactive", "all"]).default("active"),
});

export const productIdParamSchema = z.object({
  id: z.string().trim().min(1, { error: "O id do produto é obrigatório" }),
});

/**
 * Edição parcial: envie só o que quer mudar.
 * `stock` é recusado de propósito — a quantidade só muda por movimentações.
 */
export const updateProductSchema = z
  .object({
    name: z.string().trim().min(1, { error: "O nome não pode ser vazio" }),
    sku: z.string().trim().min(1, { error: "O SKU não pode ser vazio" }),
    description: z
      .string()
      .max(500, { error: "A descrição não pode exceder 500 caracteres" })
      .nullable(),
    price: z.number({ error: "O preço deve ser um número" }).positive({
      error: "O preço deve ser maior que zero",
    }),
    minStock: z
      .number({ error: "O estoque mínimo deve ser um número" })
      .int({ error: "O estoque mínimo deve ser um número inteiro" })
      .nonnegative({ error: "O estoque mínimo não pode ser negativo" }),
    categoryId: z.string().trim().min(1, { error: "A categoria é inválida" }),
    stock: z
      .never({
        error: "A quantidade em estoque não pode ser alterada diretamente; use movimentações",
      })
      .optional(),
  })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    error: "Informe ao menos um campo para atualizar",
  });

export const updateProductStatusSchema = z.object({
  active: z.boolean({ error: "O campo 'active' deve ser verdadeiro ou falso" }),
});

export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type ProductStatusFilter = z.infer<typeof listProductsQuerySchema>["status"];
