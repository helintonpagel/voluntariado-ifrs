import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { UserModel } from "../models/UserModel.js";
import { ROLES } from "../utils/constants.js";
import { BadRequestError, UnauthorizedError } from "../utils/errors.js";

/**
 * Camada Service responsável pelas regras de negócio de autenticação.
 */
export class AuthService {
  /**
   * Autentica um usuário por e-mail e senha e gera um token JWT com payload { email, role }.
   * @param {string} email - E-mail institucional do usuário.
   * @param {string} password - Senha em texto plano enviada no login.
   * @returns {Promise<{ token: string, user: { id: number, name: string, email: string, role: string } }>}
   */
  static async login(email, password) {
    const validationErrors = [];
    if (!email || typeof email !== "string" || email.trim() === "") {
      validationErrors.push("O campo e-mail é obrigatório.");
    }
    if (!password || typeof password !== "string" || password.trim() === "") {
      validationErrors.push("O campo senha é obrigatório.");
    }

    if (validationErrors.length > 0) {
      throw new BadRequestError("Dados de autenticação inválidos.", validationErrors);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await UserModel.findByEmail(normalizedEmail);

    if (!user) {
      throw new UnauthorizedError("Credenciais inválidas.");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError("Credenciais inválidas.");
    }

    const validRoles = Object.values(ROLES);
    if (!validRoles.includes(user.role)) {
      throw new UnauthorizedError("Perfil de usuário inválido.");
    }

    const payload = {
      email: user.email,
      role: user.role,
    };

    const token = jwt.sign(payload, env.jwt.secret, {
      expiresIn: env.jwt.expiresIn,
    });

    logger.info("Usuário autenticado com sucesso", {
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}
