import { Router } from "express";

import {
  createProductController,
  getProductController,
  listProductsController,
  updateProductController,
  updateProductStatusController,
} from "../controllers/products.controller.js";

const productRoutes = Router();

productRoutes.get("/", listProductsController);
productRoutes.get("/:id", getProductController);
productRoutes.post("/", createProductController);
productRoutes.patch("/:id", updateProductController);
productRoutes.patch("/:id/status", updateProductStatusController);

export default productRoutes;
