import { prisma } from "../config/prisma.js";

/**
 * Camada Model responsável pelas operações de banco de dados da entidade User.
 */
export class UserModel {
  /**
   * Busca um usuário ativo pelo endereço de e-mail.
   * @param {string} email - E-mail do usuário.
   * @returns {Promise<Object|null>} Registro do usuário ou null.
   */
  static async findByEmail(email) {
    return prisma.user.findFirst({
      where: {
        email,
        deletedAt: null,
      },
    });
  }
}
