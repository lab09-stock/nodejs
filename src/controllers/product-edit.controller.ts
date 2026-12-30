import type { Request, Response } from "express";

import { sendSuccess } from "../lib/response.js";
import {
  productIdParamSchema,
  updateProductSchema,
  updateProductStatusSchema,
} from "../schemas/product.schema.js";
import { setProductStatus, updateProduct } from "../services/product-edit.service.js";

// Erros (validação, 404, 409...) sobem para o middleware global: Express 5 captura async.

export const updateProductController = async (req: Request, res: Response) => {
  const { id } = productIdParamSchema.parse(req.params);
  const input = updateProductSchema.parse(req.body);
  const product = await updateProduct(id, input);
  return sendSuccess(res, product, "Produto atualizado com sucesso");
};

export const updateProductStatusController = async (req: Request, res: Response) => {
  const { id } = productIdParamSchema.parse(req.params);
  const { active } = updateProductStatusSchema.parse(req.body);
  const product = await setProductStatus(id, active);
  return sendSuccess(res, product, active ? "Produto ativado" : "Produto desativado");
};
