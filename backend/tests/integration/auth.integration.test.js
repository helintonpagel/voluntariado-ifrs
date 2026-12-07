import { afterAll, describe, expect, it } from "@jest/globals";
import request from "supertest";
import { app } from "../../src/app.js";
import { prisma } from "../../src/config/prisma.js";

describe("Integração: Autenticação e Dashboard", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("POST /auth/login deve retornar 200 e token JWT para credenciais válidas", async () => {
    const response = await request(app).post("/auth/login").send({
      email: "admin@ifrs.edu.br",
      password: "123456",
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user).toMatchObject({
      email: "admin@ifrs.edu.br",
      role: "ADMIN",
    });
  });

  it("POST /auth/login deve retornar 401 para senha incorreta", async () => {
    const response = await request(app).post("/auth/login").send({
      email: "admin@ifrs.edu.br",
      password: "senha-incorreta",
    });

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty("error");
  });

  it("GET /dashboard deve retornar 401 quando nenhum token for enviado", async () => {
    const response = await request(app).get("/dashboard");

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty("error");
  });

  it("GET /dashboard deve retornar 200 com dados do usuário quando autenticado", async () => {
    const loginRes = await request(app).post("/auth/login").send({
      email: "admin@ifrs.edu.br",
      password: "123456",
    });

    const response = await request(app)
      .get("/dashboard")
      .set("Authorization", `Bearer ${loginRes.body.token}`);

    expect(response.status).toBe(200);
    expect(response.body.user).toMatchObject({
      email: "admin@ifrs.edu.br",
      role: "ADMIN",
    });
  });
});
