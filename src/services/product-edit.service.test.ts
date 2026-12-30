import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { AppError } from "../error/AppError.js";
import { updateProductSchema, updateProductStatusSchema } from "../schemas/product.schema.js";
import { setProductStatus, updateProduct } from "./product-edit.service.js";

type Row = {
  id: string;
  name: string;
  sku: string;
  stock: number | null;
  businessId: string;
  categoryId: string;
  deletedAt: Date | null;
};

function makeProduct(overrides: Partial<Row> = {}): Row {
  return {
    id: "p1",
    name: "Caneta",
    sku: "CAN-001",
    stock: 5,
    businessId: "b1",
    categoryId: "cat",
    deletedAt: null,
    ...overrides,
  };
}

/** Banco falso em memória: guarda os argumentos das consultas para conferir o escopo. */
function fakeDb(
  opts: { product?: Row | null; categoryExists?: boolean; skuOwnerId?: string | null } = {},
) {
  const product = opts.product === undefined ? makeProduct() : opts.product;
  const calls = {
    update: [] as unknown[],
    categoryWhere: undefined as unknown,
    skuWhere: undefined as unknown,
  };
  const db = {
    product: {
      findUnique: async (args: { where: Record<string, unknown> }) => {
        if ("businessId_sku" in args.where) {
          calls.skuWhere = args.where.businessId_sku;
          return opts.skuOwnerId ? { id: opts.skuOwnerId } : null;
        }
        return product;
      },
      update: async (args: { data: Partial<Row> }) => {
        calls.update.push(args.data);
        return { ...product, ...args.data };
      },
    },
    category: {
      findFirst: async (args: { where: unknown }) => {
        calls.categoryWhere = args.where;
        return opts.categoryExists === false ? null : { id: "cat" };
      },
    },
  };
  return { db: db as never, calls };
}

async function rejectsWith(promise: Promise<unknown>, statusCode: number) {
  await assert.rejects(promise, (err) => err instanceof AppError && err.statusCode === statusCode);
}

describe("updateProduct", () => {
  it("atualiza só os campos enviados e nunca envia stock", async () => {
    const { db, calls } = fakeDb();
    await updateProduct("p1", { price: 19.9 }, db);
    assert.deepEqual(calls.update, [{ price: 19.9 }]);
  });

  it("retorna 404 quando o produto não existe", async () => {
    const { db } = fakeDb({ product: null });
    await rejectsWith(updateProduct("x", { name: "Novo nome" }, db), 404);
  });

  it("retorna 409 quando o produto está desativado", async () => {
    const { db } = fakeDb({ product: makeProduct({ deletedAt: new Date() }) });
    await rejectsWith(updateProduct("p1", { name: "Novo nome" }, db), 409);
  });

  it("retorna 404 quando a categoria não existe e não atualiza nada", async () => {
    const { db, calls } = fakeDb({ categoryExists: false });
    await rejectsWith(updateProduct("p1", { categoryId: "nope" }, db), 404);
    assert.equal(calls.update.length, 0);
  });

  it("busca a categoria dentro do mesmo negócio do produto e ignora desativadas", async () => {
    const { db, calls } = fakeDb();
    await updateProduct("p1", { categoryId: "cat2" }, db);
    assert.deepEqual(calls.categoryWhere, { id: "cat2", businessId: "b1", deletedAt: null });
  });

  it("retorna 409 quando o SKU já pertence a outro produto do mesmo negócio", async () => {
    const { db, calls } = fakeDb({ skuOwnerId: "outro" });
    await rejectsWith(updateProduct("p1", { sku: "JA-EXISTE" }, db), 409);
    assert.deepEqual(calls.skuWhere, { businessId: "b1", sku: "JA-EXISTE" });
    assert.equal(calls.update.length, 0);
  });

  it("aceita um SKU livre", async () => {
    const { db, calls } = fakeDb({ skuOwnerId: null });
    await updateProduct("p1", { sku: "NOVO-001" }, db);
    assert.deepEqual(calls.update, [{ sku: "NOVO-001" }]);
  });

  it("não considera conflito reenviar o próprio SKU", async () => {
    const { db, calls } = fakeDb({ skuOwnerId: "p1" });
    await updateProduct("p1", { sku: "CAN-001", name: "Caneta azul" }, db);
    assert.equal(calls.skuWhere, undefined); // nem consulta: o SKU não mudou
    assert.deepEqual(calls.update, [{ sku: "CAN-001", name: "Caneta azul" }]);
  });
});

describe("setProductStatus", () => {
  it("desativa preenchendo deletedAt, sem apagar o produto", async () => {
    const { db, calls } = fakeDb();
    await setProductStatus("p1", false, db);
    assert.equal(calls.update.length, 1);
    assert.ok((calls.update[0] as { deletedAt: Date }).deletedAt instanceof Date);
  });

  it("reativa limpando deletedAt", async () => {
    const { db, calls } = fakeDb({ product: makeProduct({ deletedAt: new Date() }) });
    await setProductStatus("p1", true, db);
    assert.deepEqual(calls.update, [{ deletedAt: null }]);
  });

  it("é idempotente: desativar de novo preserva a data original", async () => {
    const { db, calls } = fakeDb({ product: makeProduct({ deletedAt: new Date("2026-01-01") }) });
    await setProductStatus("p1", false, db);
    assert.equal(calls.update.length, 0);
  });

  it("retorna 404 quando o produto não existe", async () => {
    const { db } = fakeDb({ product: null });
    await rejectsWith(setProductStatus("x", false, db), 404);
  });
});

describe("schemas", () => {
  it("recusa alterar o estoque diretamente", () => {
    const result = updateProductSchema.safeParse({ stock: 50 });
    assert.equal(result.success, false);
    assert.match(JSON.stringify(result.error?.issues), /estoque/);
  });

  it("recusa corpo vazio e campos desconhecidos", () => {
    assert.equal(updateProductSchema.safeParse({}).success, false);
    assert.equal(updateProductSchema.safeParse({ foo: 1 }).success, false);
  });

  it("aceita edição parcial válida", () => {
    assert.equal(updateProductSchema.safeParse({ price: 10 }).success, true);
    assert.equal(updateProductSchema.safeParse({ description: null }).success, true);
    assert.equal(updateProductSchema.safeParse({ sku: "ABC", minStock: 3 }).success, true);
  });

  it("recusa preço, SKU e estoque mínimo inválidos", () => {
    assert.equal(updateProductSchema.safeParse({ price: 0 }).success, false);
    assert.equal(updateProductSchema.safeParse({ price: "10" }).success, false);
    assert.equal(updateProductSchema.safeParse({ sku: "   " }).success, false);
    assert.equal(updateProductSchema.safeParse({ minStock: -1 }).success, false);
    assert.equal(updateProductSchema.safeParse({ minStock: 1.5 }).success, false);
  });

  it("exige 'active' booleano no status", () => {
    assert.equal(updateProductStatusSchema.safeParse({ active: false }).success, true);
    assert.equal(updateProductStatusSchema.safeParse({ active: "no" }).success, false);
    assert.equal(updateProductStatusSchema.safeParse({}).success, false);
  });
});
