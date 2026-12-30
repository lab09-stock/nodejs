import { Router } from "express";
import {
  updateProductController,
  updateProductStatusController,
} from "../controllers/product-edit.controller";
import { createProductController } from "../controllers/products.controller";

const productRoutes = Router();

productRoutes.post("/", createProductController);
productRoutes.patch("/:id", updateProductController);
productRoutes.patch("/:id/status", updateProductStatusController);

export default productRoutes;
