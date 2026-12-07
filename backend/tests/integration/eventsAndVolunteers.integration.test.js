import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import request from "supertest";
import { app } from "../../src/app.js";
import { prisma } from "../../src/config/prisma.js";

describe("Integração: Eventos, Voluntários e Inscrições (N:N)", () => {
  let adminToken;
  let userToken;
  const createdEventIds = [];
  const createdVolunteerIds = [];

  beforeAll(async () => {
    const [adminRes, userRes] = await Promise.all([
      request(app).post("/auth/login").send({
        email: "admin@ifrs.edu.br",
        password: "123456",
      }),
      request(app).post("/auth/login").send({
        email: "coordenador@ifrs.edu.br",
        password: "123456",
      }),
    ]);

    adminToken = adminRes.body.token;
    userToken = userRes.body.token;
  });

  afterAll(async () => {
    if (createdEventIds.length > 0 || createdVolunteerIds.length > 0) {
      await prisma.eventVolunteer.deleteMany({
        where: {
          OR: [{ eventId: { in: createdEventIds } }, { volunteerId: { in: createdVolunteerIds } }],
        },
      });
    }

    if (createdVolunteerIds.length > 0) {
      await prisma.volunteer.deleteMany({
        where: { id: { in: createdVolunteerIds } },
      });
    }

    if (createdEventIds.length > 0) {
      await prisma.event.deleteMany({
        where: { id: { in: createdEventIds } },
      });
    }

    await prisma.$disconnect();
  });

  it("GET /events deve retornar 200 e um array de eventos ativos", async () => {
    const response = await request(app).get("/events");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  it("POST /events deve retornar 403 quando usuário comum (USER) tentar criar evento", async () => {
    const response = await request(app)
      .post("/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        title: "Evento Não Autorizado",
        date: "2027-08-01T10:00:00.000Z",
        location: "Campus IFRS",
        maxVolunteers: 5,
      });

    expect(response.status).toBe(403);
    expect(response.body).toHaveProperty("error");
  });

  it("deve criar evento com 1 vaga, cadastrar 2 voluntários e bloquear o 2º por lotação", async () => {
    // 1. Admin cria evento com capacidade máxima = 1
    const eventRes = await request(app)
      .post("/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Evento Integração Teste Lotação",
        description: "Criado automaticamente pelo Supertest",
        date: "2027-09-10T14:00:00.000Z",
        location: "Laboratório de Testes",
        maxVolunteers: 1,
      });

    expect(eventRes.status).toBe(201);
    const eventId = eventRes.body.id;
    createdEventIds.push(eventId);

    // 2. Cadastra 2 voluntários distintos
    const uniqueSuffix = Date.now();
    const vol1Res = await request(app)
      .post("/volunteers")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Voluntário Integração 1",
        email: `vol1.${uniqueSuffix}@teste.ifrs.edu.br`,
        phone: "(54) 99000-0001",
      });

    expect(vol1Res.status).toBe(201);
    createdVolunteerIds.push(vol1Res.body.id);

    const vol2Res = await request(app)
      .post("/volunteers")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Voluntário Integração 2",
        email: `vol2.${uniqueSuffix}@teste.ifrs.edu.br`,
        phone: "(54) 99000-0002",
      });

    expect(vol2Res.status).toBe(201);
    createdVolunteerIds.push(vol2Res.body.id);

    // 3. Inscreve o 1º voluntário (sucesso: 1/1 vaga)
    const enroll1Res = await request(app)
      .post(`/events/${eventId}/volunteers`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ volunteerId: vol1Res.body.id });

    expect(enroll1Res.status).toBe(201);
    expect(enroll1Res.body.currentVolunteers).toBe(1);

    // 4. Tenta inscrever o 2º voluntário (erro 400: evento lotado)
    const enroll2Res = await request(app)
      .post(`/events/${eventId}/volunteers`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ volunteerId: vol2Res.body.id });

    expect(enroll2Res.status).toBe(400);
    expect(enroll2Res.body.error).toMatch(/Limite máximo de voluntários atingido/i);

    // 5. Remove inscrição do 1º voluntário (204)
    const unenrollRes = await request(app)
      .delete(`/events/${eventId}/volunteers/${vol1Res.body.id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(unenrollRes.status).toBe(204);
  });

  it("GET /events/999999 deve retornar 404 para evento inexistente", async () => {
    const response = await request(app).get("/events/999999");

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty("error");
  });
});
