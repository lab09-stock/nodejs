import { Router } from "express";
import {
  editCategoryController,
  listCategoriesController,
  deleteCategoryController,
} from "../controllers/category.controller";

const routerCategory = Router();

routerCategory.get("/", listCategoriesController);
routerCategory.patch("/:id", editCategoryController);
routerCategory.put("/:id", deleteCategoryController);

export default routerCategory;
