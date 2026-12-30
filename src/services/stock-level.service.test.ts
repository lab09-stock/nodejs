import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  DEFAULT_LOW_STOCK_THRESHOLD,
  classifyStock,
  isStockLevel,
  stockLevelWhere,
  withStockLevel,
} from "./stock-level.service.js";

describe("classifyStock", () => {
  it("classifica estoque zerado, negativo ou ausente como OUT_OF_STOCK", () => {
    assert.equal(classifyStock(0), "OUT_OF_STOCK");
    assert.equal(classifyStock(-3), "OUT_OF_STOCK");
    assert.equal(classifyStock(null), "OUT_OF_STOCK");
    assert.equal(classifyStock(undefined), "OUT_OF_STOCK");
  });

  it("classifica de 1 até o limite (inclusive) como LOW", () => {
    assert.equal(classifyStock(1), "LOW");
    assert.equal(classifyStock(DEFAULT_LOW_STOCK_THRESHOLD), "LOW");
  });

  it("classifica acima do limite como NORMAL", () => {
    assert.equal(classifyStock(DEFAULT_LOW_STOCK_THRESHOLD + 1), "NORMAL");
    assert.equal(classifyStock(500), "NORMAL");
  });

  it("respeita um limite customizado", () => {
    assert.equal(classifyStock(30, 50), "LOW");
    assert.equal(classifyStock(51, 50), "NORMAL");
  });
});

describe("withStockLevel", () => {
  it("mantém os campos do produto e acrescenta stockLevel", () => {
    assert.deepEqual(withStockLevel({ id: "a", stock: 4 }), {
      id: "a",
      stock: 4,
      stockLevel: "LOW",
    });
  });
});

describe("isStockLevel", () => {
  it("aceita só os três níveis válidos", () => {
    assert.equal(isStockLevel("LOW"), true);
    assert.equal(isStockLevel("low"), false);
    assert.equal(isStockLevel(undefined), false);
  });
});

describe("stockLevelWhere", () => {
  it("gera filtros coerentes com classifyStock", () => {
    assert.deepEqual(stockLevelWhere("OUT_OF_STOCK"), {
      OR: [{ stock: null }, { stock: { lte: 0 } }],
    });
    assert.deepEqual(stockLevelWhere("LOW"), { stock: { gt: 0, lte: 10 } });
    assert.deepEqual(stockLevelWhere("NORMAL", 20), { stock: { gt: 20 } });
  });
});
