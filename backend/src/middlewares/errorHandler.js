import { AppError } from "../utils/AppError.js";
import { logger } from "../config/logger.js";

/**
 * Middleware global de tratamento de erros do Express.
 * @param {Error} err
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} _next
 */
export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    logger.warn("Erro operacional tratado", {
      name: err.name,
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
      method: req.method,
      path: req.originalUrl,
    });

    const payload = { error: err.message };
    if (err.errors) {
      payload.errors = err.errors;
    }

    return res.status(err.statusCode).json(payload);
  }

  if (err.type === "entity.parse.failed") {
    logger.warn("JSON inválido recebido na requisição", {
      method: req.method,
      path: req.originalUrl,
    });

    return res.status(400).json({ error: "Corpo da requisição contém JSON inválido." });
  }

  logger.error("Erro interno não tratado", {
    message: err.message,
    stack: err.stack,
    method: req.method,
    path: req.originalUrl,
  });

  return res.status(500).json({ error: "Erro interno no servidor." });
}
