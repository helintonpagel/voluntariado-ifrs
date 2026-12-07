import { AuthService } from "../services/AuthService.js";

/**
 * Camada Controller responsável pelas requisições de autenticação e acesso ao dashboard.
 */
export class AuthController {
  /**
   * Autentica o usuário e retorna o token JWT (POST /auth/login).
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  static async login(req, res) {
    const { email, password } = req.body ?? {};
    const result = await AuthService.login(email, password);
    return res.status(200).json(result);
  }

  /**
   * Retorna os dados da rota protegida (GET /dashboard).
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  static async getDashboard(req, res) {
    return res.status(200).json({
      message: "Bem-vindo ao painel do Sistema de Voluntariado do IFRS!",
      user: req.user,
    });
  }
}
