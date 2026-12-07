import { BadRequestError } from "./errors.js";

export const ROLES = Object.freeze({
  ADMIN: "ADMIN",
  USER: "USER",
});

/**
 * Converte e valida um identificador numérico positivo vindo de parâmetros de rota ou payload.
 * @param {string|number} value
 * @param {string} [fieldName="ID"]
 * @returns {number}
 */
export function parsePositiveInt(value, fieldName = "ID") {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new BadRequestError(`${fieldName} deve ser um número inteiro positivo.`);
  }
  return parsed;
}
