import { Router } from "express";
import {
  editCategoryController,
  deleteCategoryController,
} from "../controllers/category.controller";

const routerCategory = Router();

routerCategory.patch("/:id", editCategoryController);
routerCategory.put("/:id", deleteCategoryController);

export default routerCategory;
