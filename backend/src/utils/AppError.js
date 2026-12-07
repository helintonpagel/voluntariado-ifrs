/**
 * Classe de erro operacional para padronizar status HTTP e mensagens de negócio.
 */
export class AppError extends Error {
  /**
   * @param {string} message - Mensagem descritiva do erro.
   * @param {number} [statusCode=400] - Código de status HTTP associado.
   * @param {string[]} [errors=[]] - Array de mensagens de erro adicionais.
   */
  constructor(message, statusCode = 400, errors = []) {
    super(message);

    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = true;

    if (errors.length > 0) {
      this.errors = errors;
    }

    Error.captureStackTrace(this, this.constructor);
  }
}
