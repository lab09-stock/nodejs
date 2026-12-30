import type { Request, Response } from "express";

import { currentUserId } from "../lib/business.js";
import { sendSuccess } from "../lib/response.js";
import {
  createProductSchema,
  listProductsQuerySchema,
  productIdParamSchema,
  updateProductSchema,
  updateProductStatusSchema,
} from "../schemas/product.schema.js";
import { setProductStatus, updateProduct } from "../services/product-edit.service.js";
import { createProduct, getProduct, listProducts } from "../services/products.service.js";

// Erros (validação, 404, 409...) sobem para o middleware global: Express 5 captura async.

export const listProductsController = async (req: Request, res: Response) => {
  const { status } = listProductsQuerySchema.parse(req.query);
  return sendSuccess(res, await listProducts(status));
};

export const getProductController = async (req: Request, res: Response) => {
  const { id } = productIdParamSchema.parse(req.params);
  return sendSuccess(res, await getProduct(id));
};

export const createProductController = async (req: Request, res: Response) => {
  const input = createProductSchema.parse(req.body);
  const product = await createProduct(input, currentUserId(req.user));
  return sendSuccess(res, product, "Produto cadastrado com sucesso", 201);
};

export const updateProductController = async (req: Request, res: Response) => {
  const { id } = productIdParamSchema.parse(req.params);
  const input = updateProductSchema.parse(req.body);
  await updateProduct(id, input);
  return sendSuccess(res, await getProduct(id), "Produto atualizado com sucesso");
};

export const updateProductStatusController = async (req: Request, res: Response) => {
  const { id } = productIdParamSchema.parse(req.params);
  const { active } = updateProductStatusSchema.parse(req.body);
  await setProductStatus(id, active);
  const message = active ? "Produto reativado" : "Produto desativado";
  return sendSuccess(res, await getProduct(id), message);
};
