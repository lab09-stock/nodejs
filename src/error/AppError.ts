export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(statusCode: number, message: string, code = "APP_ERROR", details?: unknown) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }

  static badRequest(message = "Requisição inválida", details?: unknown) {
    return new AppError(400, message, "BAD_REQUEST", details);
  }

  static unauthorized(message = "Não autenticado") {
    return new AppError(401, message, "UNAUTHORIZED");
  }

  static forbidden(message = "Acesso negado") {
    return new AppError(403, message, "FORBIDDEN");
  }

  static notFound(message = "Recurso não encontrado") {
    return new AppError(404, message, "NOT_FOUND");
  }

  static conflict(message = "Conflito de dados") {
    return new AppError(409, message, "CONFLICT");
  }
}
