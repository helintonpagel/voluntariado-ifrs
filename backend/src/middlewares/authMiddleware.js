import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ROLES } from "../utils/constants.js";
import { ForbiddenError, UnauthorizedError } from "../utils/errors.js";

/**
 * Valida o token JWT enviado no header Authorization (Bearer <token>).
 * @param {import("express").Request} req
 * @param {import("express").Response} _res
 * @param {import("express").NextFunction} next
 */
export function authenticateToken(req, _res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new UnauthorizedError("Token de autenticação não fornecido ou malformado.");
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new UnauthorizedError("Token de autenticação não fornecido.");
  }

  try {
    req.user = jwt.verify(token, env.jwt.secret);
    return next();
  } catch {
    throw new UnauthorizedError("Token inválido ou expirado.");
  }
}

/**
 * Restringe o acesso a usuários cuja role esteja na lista permitida.
 * @param {...string} allowedRoles - Roles autorizadas (ex: ROLES.ADMIN).
 * @returns {import("express").RequestHandler}
 */
export function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      throw new ForbiddenError("Acesso negado. Permissão insuficiente para esta operação.");
    }
    return next();
  };
}

/**
 * Atalho de autorização exclusivo para administradores (role = ADMIN).
 */
export const authorizeAdmin = authorizeRoles(ROLES.ADMIN);
