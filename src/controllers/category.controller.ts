import { categorySchema } from "../schemas/category.schema";
import { deleteCategory, editCategory, listCategories } from "../services/category.service";
import { sendSuccess } from "../lib/response.js";
import type { Request, Response } from "express";

export const listCategoriesController = async (_req: Request, res: Response) => {
  return sendSuccess(res, await listCategories());
};

export const editCategoryController = async (req: Request, res: Response) => {
  try {
    const validate = categorySchema.safeParse(req.body);
    if (!validate.success) {
      return res.status(400).json({ error: validate.error.message });
    }
    const updatedCategory = await editCategory(req.params.id as string, validate.data);
    return res.json(updatedCategory);
  } catch (error) {
    return res.status(500).json({ message: "Erro ao editar categoria", error });
  }
};

export const deleteCategoryController = async (req: Request, res: Response) => {
  try {
    const deletedCategory = await deleteCategory(req.params.id as string);
    return res.json(deletedCategory);
  } catch (error) {
    return res.status(500).json({ message: "Erro ao deletar categoria", error });
  }
};
