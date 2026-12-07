import { afterEach, describe, expect, it, jest } from "@jest/globals";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../src/config/env.js";
import { UserModel } from "../../src/models/UserModel.js";
import { AuthService } from "../../src/services/AuthService.js";
import { BadRequestError, UnauthorizedError } from "../../src/utils/errors.js";

describe("AuthService (Testes Unitários)", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("deve autenticar usuário válido e retornar token JWT com payload { email, role }", async () => {
    const passwordHash = await bcrypt.hash("123456", 4);

    jest.spyOn(UserModel, "findByEmail").mockResolvedValue({
      id: 1,
      name: "Administrador IFRS",
      email: "admin@ifrs.edu.br",
      password: passwordHash,
      role: "ADMIN",
    });

    const result = await AuthService.login("admin@ifrs.edu.br", "123456");

    expect(result.token).toEqual(expect.any(String));
    expect(result.user).toEqual({
      id: 1,
      name: "Administrador IFRS",
      email: "admin@ifrs.edu.br",
      role: "ADMIN",
    });

    const decoded = jwt.verify(result.token, env.jwt.secret);
    expect(decoded.email).toBe("admin@ifrs.edu.br");
    expect(decoded.role).toBe("ADMIN");
  });

  it("deve lançar BadRequestError quando e-mail ou senha não forem informados", async () => {
    await expect(AuthService.login("", "")).rejects.toThrow(BadRequestError);
  });

  it("deve lançar UnauthorizedError quando o usuário não existir", async () => {
    jest.spyOn(UserModel, "findByEmail").mockResolvedValue(null);

    await expect(AuthService.login("inexistente@ifrs.edu.br", "123456")).rejects.toThrow(
      UnauthorizedError,
    );
  });

  it("deve lançar UnauthorizedError quando a senha estiver incorreta", async () => {
    const passwordHash = await bcrypt.hash("123456", 4);

    jest.spyOn(UserModel, "findByEmail").mockResolvedValue({
      id: 1,
      name: "Administrador IFRS",
      email: "admin@ifrs.edu.br",
      password: passwordHash,
      role: "ADMIN",
    });

    await expect(AuthService.login("admin@ifrs.edu.br", "senha_errada")).rejects.toThrow(
      UnauthorizedError,
    );
  });
});
