/**
 * Regra de negócio central para classificar o nível de estoque de um produto.
 *
 * Toda a aplicação (listagem, consulta, filtros, relatórios) deve usar este
 * módulo em vez de reimplementar comparações de quantidade.
 *
 * - OUT_OF_STOCK: estoque zerado, negativo ou não informado
 * - LOW:          estoque entre 1 e o limite (inclusive)
 * - NORMAL:       estoque acima do limite
 */

export const STOCK_LEVELS = ["NORMAL", "LOW", "OUT_OF_STOCK"] as const;

export type StockLevel = (typeof STOCK_LEVELS)[number];

/** Quantidade máxima (inclusive) para um produto ser considerado com estoque baixo. */
export const DEFAULT_LOW_STOCK_THRESHOLD = 10;

export function isStockLevel(value: unknown): value is StockLevel {
  return typeof value === "string" && (STOCK_LEVELS as readonly string[]).includes(value);
}

export function classifyStock(
  stock: number | null | undefined,
  lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD,
): StockLevel {
  if (stock == null || stock <= 0) return "OUT_OF_STOCK";
  if (stock <= lowStockThreshold) return "LOW";
  return "NORMAL";
}

/** Acrescenta o campo `stockLevel` a qualquer objeto que tenha `stock`. */
export function withStockLevel<T extends { stock: number | null }>(
  product: T,
  lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD,
): T & { stockLevel: StockLevel } {
  return { ...product, stockLevel: classifyStock(product.stock, lowStockThreshold) };
}

/**
 * Condição de filtro (formato do `where` do Prisma) equivalente a `classifyStock`,
 * para filtrar por nível direto no banco sem carregar todos os produtos.
 */
export function stockLevelWhere(
  level: StockLevel,
  lowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD,
) {
  switch (level) {
    case "OUT_OF_STOCK":
      return { OR: [{ stock: null }, { stock: { lte: 0 } }] };
    case "LOW":
      return { stock: { gt: 0, lte: lowStockThreshold } };
    case "NORMAL":
      return { stock: { gt: lowStockThreshold } };
  }
}
