/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma } from "../lib/prisma";
import { BUSINESS_ID } from "../lib/business";

export const listCategories = () =>
  prisma.category.findMany({
    where: { businessId: BUSINESS_ID, deletedAt: null },
    select: { id: true, name: true, description: true },
    orderBy: { name: "asc" },
  });

export const editCategory = async (id: string, dataCategory: any) => {
  const existingCategory = await prisma.category.findUnique({
    where: { name: dataCategory.name },
  });
  if (existingCategory) {
    throw new Error("Existe uma catgoria com esse nome");
  }
  const updatedCategory = await prisma.category.update({
    where: { id: id },
    data: {
      name: dataCategory.name,
      description: dataCategory.description,
    },
  });
  return updatedCategory;
};

export const deleteCategory = async (id: string) => {
  const existingProdutc = await prisma.product.findMany({
    where: { categoryId: id },
  });
  if (existingProdutc.length > 0) {
    throw new Error("Não é possível deletar uma categoria que possui produtos");
  }
  const deletedCategory = await prisma.category.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  return deletedCategory;
};
