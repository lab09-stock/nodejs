import { Prisma } from "../../generated/prisma/client.js";
import { AppError } from "../error/AppError.js";
import { prisma } from "../lib/prisma.js";
import type { UpdateProductInput } from "../schemas/product.schema.js";

type ProductDb = typeof prisma;

const SKU_CONFLICT_MESSAGE = "Já existe um produto com este SKU neste negócio";

async function findProductOrFail(id: string, db: ProductDb) {
  const product = await db.product.findUnique({ where: { id } });
  if (!product) throw AppError.notFound("Produto não encontrado");
  return product;
}

/**
 * Atualiza dados do produto. Não toca em `stock`: a quantidade só muda por movimentações.
 * Produto desativado precisa ser reativado antes de ser editado.
 * Categoria e SKU são validados dentro do mesmo negócio (`businessId`) do produto.
 */
export async function updateProduct(id: string, input: UpdateProductInput, db: ProductDb = prisma) {
  const product = await findProductOrFail(id, db);

  if (product.deletedAt) {
    throw AppError.conflict("Produto desativado; reative-o antes de editar");
  }

  if (input.categoryId !== undefined) {
    const category = await db.category.findFirst({
      where: { id: input.categoryId, businessId: product.businessId, deletedAt: null },
      select: { id: true },
    });
    if (!category) throw AppError.notFound("Categoria não encontrada para este negócio");
  }

  if (input.sku !== undefined && input.sku !== product.sku) {
    const skuOwner = await db.product.findUnique({
      where: { businessId_sku: { businessId: product.businessId, sku: input.sku } },
      select: { id: true },
    });
    if (skuOwner && skuOwner.id !== id) throw AppError.conflict(SKU_CONFLICT_MESSAGE);
  }

  // Monta o `data` só com o que foi enviado (exactOptionalPropertyTypes não aceita undefined).
  const data: {
    name?: string;
    sku?: string;
    description?: string | null;
    price?: number;
    minStock?: number;
    categoryId?: string;
  } = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.sku !== undefined) data.sku = input.sku;
  if (input.description !== undefined) data.description = input.description;
  if (input.price !== undefined) data.price = input.price;
  if (input.minStock !== undefined) data.minStock = input.minStock;
  if (input.categoryId !== undefined) data.categoryId = input.categoryId;

  try {
    return await db.product.update({ where: { id }, data });
  } catch (error) {
    // Corrida entre a checagem acima e o update: o banco garante a unicidade (businessId, sku).
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw AppError.conflict(SKU_CONFLICT_MESSAGE);
    }
    throw error;
  }
}

/**
 * Ativa ou desativa o produto (soft delete via `deletedAt`).
 * Nada é apagado: o histórico de movimentações continua ligado ao produto.
 * Operação idempotente: repetir o mesmo estado não altera a data original.
 */
export async function setProductStatus(id: string, active: boolean, db: ProductDb = prisma) {
  const product = await findProductOrFail(id, db);

  if (active) {
    if (product.deletedAt === null) return product;
    return db.product.update({ where: { id }, data: { deletedAt: null } });
  }

  if (product.deletedAt !== null) return product;
  return db.product.update({ where: { id }, data: { deletedAt: new Date() } });
}
