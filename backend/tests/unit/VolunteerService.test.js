import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { VolunteerModel } from "../../src/models/VolunteerModel.js";
import { VolunteerService } from "../../src/services/VolunteerService.js";
import { BadRequestError, ConflictError, NotFoundError } from "../../src/utils/errors.js";

describe("VolunteerService (Testes Unitários)", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("deve cadastrar voluntário com dados válidos", async () => {
    jest.spyOn(VolunteerModel, "findByEmail").mockResolvedValue(null);
    const createSpy = jest.spyOn(VolunteerModel, "create").mockResolvedValue({
      id: 10,
      name: "Lucas Silva",
      email: "lucas@aluno.ifrs.edu.br",
      phone: "(54) 99999-0000",
      events: [],
    });

    const result = await VolunteerService.createVolunteer({
      name: "Lucas Silva",
      email: "LUCAS@aluno.ifrs.edu.br",
      phone: "(54) 99999-0000",
    });

    expect(createSpy).toHaveBeenCalledWith({
      name: "Lucas Silva",
      email: "lucas@aluno.ifrs.edu.br",
      phone: "(54) 99999-0000",
    });
    expect(result.id).toBe(10);
  });

  it("deve lançar ConflictError ao cadastrar voluntário com e-mail já ativo", async () => {
    jest.spyOn(VolunteerModel, "findByEmail").mockResolvedValue({
      id: 1,
      email: "ana.souza@aluno.ifrs.edu.br",
    });

    await expect(
      VolunteerService.createVolunteer({
        name: "Outra Pessoa",
        email: "ana.souza@aluno.ifrs.edu.br",
      }),
    ).rejects.toThrow(ConflictError);
  });

  it("deve lançar BadRequestError ao enviar e-mail inválido", async () => {
    await expect(
      VolunteerService.createVolunteer({
        name: "Sem Email",
        email: "email-invalido",
      }),
    ).rejects.toThrow(BadRequestError);
  });

  it("deve lançar NotFoundError ao excluir voluntário inexistente", async () => {
    jest.spyOn(VolunteerModel, "findById").mockResolvedValue(null);

    await expect(VolunteerService.deleteVolunteer(999)).rejects.toThrow(NotFoundError);
  });
});
