import { Prisma } from "../../generated/prisma/client.js";
import { AppError } from "../error/AppError.js";
import { BUSINESS_ID } from "../lib/business.js";
import { prisma } from "../lib/prisma.js";
import type { CreateProductInput, ProductStatusFilter } from "../schemas/product.schema.js";
import { classifyStock } from "./stock-level.service.js";

const SKU_CONFLICT_MESSAGE = "Já existe um produto com este SKU neste negócio";

const productInclude = {
  category: { select: { id: true, name: true } },
} satisfies Prisma.ProductInclude;

type ProductWithCategory = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

/** Formato de produto devolvido pela API. */
export function toProductResponse(product: ProductWithCategory) {
  const stock = product.stock ?? 0;
  return {
    id: product.id,
    name: product.name,
    sku: product.sku,
    description: product.description,
    price: Number(product.price),
    stock,
    minStock: product.minStock,
    // O estoque baixo de cada produto é o mínimo cadastrado nele.
    stockLevel: classifyStock(stock, product.minStock),
    active: product.deletedAt === null,
    category: product.category,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

const statusWhere: Record<ProductStatusFilter, Prisma.ProductWhereInput> = {
  active: { deletedAt: null },
  inactive: { deletedAt: { not: null } },
  all: {},
};

export async function listProducts(status: ProductStatusFilter) {
  const products = await prisma.product.findMany({
    where: { businessId: BUSINESS_ID, ...statusWhere[status] },
    include: productInclude,
    orderBy: { name: "asc" },
  });
  return products.map(toProductResponse);
}

export async function getProduct(id: string) {
  const product = await prisma.product.findFirst({
    where: { id, businessId: BUSINESS_ID },
    include: productInclude,
  });
  if (!product) throw AppError.notFound("Produto não encontrado");
  return toProductResponse(product);
}

/** Cria o produto com estoque zero: a quantidade só muda por movimentações. */
export async function createProduct(input: CreateProductInput, userId: string) {
  const category = await prisma.category.findFirst({
    where: { id: input.categoryId, businessId: BUSINESS_ID, deletedAt: null },
    select: { id: true },
  });
  if (!category) throw AppError.notFound("Categoria não encontrada para este negócio");

  try {
    const product = await prisma.product.create({
      data: {
        name: input.name,
        sku: input.sku,
        description: input.description ?? null,
        price: input.price,
        minStock: input.minStock,
        categoryId: input.categoryId,
        stock: 0,
        businessId: BUSINESS_ID,
        clientId: userId,
      },
      include: productInclude,
    });
    return toProductResponse(product);
  } catch (error) {
    // A unicidade (businessId, sku) é garantida pelo banco.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw AppError.conflict(SKU_CONFLICT_MESSAGE);
    }
    throw error;
  }
}
