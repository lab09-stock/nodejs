import type { AuthenticatedUser } from "../types/express.js";
import { AppError } from "../error/AppError.js";

/**
 * O token do Spring não traz o negócio, então a instalação atende um único negócio,
 * definido por `BUSINESS_ID`. Quando houver multiempresa, só este arquivo muda.
 */
export const BUSINESS_ID = process.env.BUSINESS_ID || "default";

/** Usuário que está fazendo a operação (`uid`; tokens antigos só têm `sub`, o e-mail). */
export function currentUserId(user: AuthenticatedUser | undefined): string {
  const id = user?.uid ?? user?.sub;
  if (typeof id !== "string" || !id) throw AppError.unauthorized("Token sem identificação");
  return id;
}
