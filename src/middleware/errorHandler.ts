import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";

import { AppError } from "../error/AppError.js";
import { sendError } from "../lib/response.js";

export const notFoundHandler: RequestHandler = (req, res) => {
  sendError(res, 404, "NOT_FOUND", `Rota não encontrada: ${req.method} ${req.originalUrl}`);
};

// Precisa dos 4 parâmetros para o Express reconhecê-lo como handler de erro.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.code, err.message, err.details);
  }

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    return sendError(res, 400, "VALIDATION_ERROR", "Dados inválidos", details);
  }

  // JSON malformado no body (erro do express.json)
  if (err instanceof SyntaxError && "body" in err) {
    return sendError(res, 400, "INVALID_JSON", "JSON inválido no corpo da requisição");
  }

  console.error(err);
  return sendError(res, 500, "INTERNAL_SERVER_ERROR", "Erro interno do servidor");
};
