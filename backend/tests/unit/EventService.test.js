import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { EventModel } from "../../src/models/EventModel.js";
import { VolunteerModel } from "../../src/models/VolunteerModel.js";
import { EventService } from "../../src/services/EventService.js";
import { BadRequestError, ConflictError, NotFoundError } from "../../src/utils/errors.js";

describe("EventService (Testes Unitários)", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("deve criar um evento com dados válidos", async () => {
    const mockCreated = {
      id: 10,
      title: "Mutirão Solidário",
      description: "Descrição",
      date: new Date("2027-06-01T10:00:00.000Z"),
      location: "Campus IFRS",
      maxVolunteers: 20,
      currentVolunteers: 0,
      volunteers: [],
    };

    const createSpy = jest.spyOn(EventModel, "create").mockResolvedValue(mockCreated);

    const result = await EventService.createEvent({
      title: "  Mutirão Solidário  ",
      description: "Descrição",
      date: "2027-06-01T10:00:00.000Z",
      location: "Campus IFRS",
      maxVolunteers: 20,
    });

    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(result.id).toBe(10);
    expect(result.title).toBe("Mutirão Solidário");
  });

  it("deve lançar BadRequestError ao criar evento com maxVolunteers <= 0", async () => {
    await expect(
      EventService.createEvent({
        title: "Evento Inválido",
        date: "2027-06-01T10:00:00.000Z",
        location: "Campus IFRS",
        maxVolunteers: 0,
      }),
    ).rejects.toThrow(BadRequestError);
  });

  it("deve lançar NotFoundError ao buscar evento inexistente", async () => {
    jest.spyOn(EventModel, "findById").mockResolvedValue(null);

    await expect(EventService.getEventById(999)).rejects.toThrow(NotFoundError);
  });

  it("deve impedir redução de maxVolunteers abaixo do total já inscrito", async () => {
    jest.spyOn(EventModel, "findById").mockResolvedValue({
      id: 1,
      title: "Doação de Sangue",
      description: null,
      date: new Date("2027-03-15T09:00:00.000Z"),
      location: "Ginásio",
      maxVolunteers: 10,
      currentVolunteers: 5,
    });

    await expect(EventService.updateEvent(1, { maxVolunteers: 3 })).rejects.toThrow(
      BadRequestError,
    );
  });

  it("deve inscrever voluntário quando o evento possui vagas disponíveis", async () => {
    const eventBefore = {
      id: 1,
      title: "Doação de Sangue",
      maxVolunteers: 5,
      currentVolunteers: 1,
    };
    const eventAfter = { ...eventBefore, currentVolunteers: 2 };

    jest
      .spyOn(EventModel, "findById")
      .mockResolvedValueOnce(eventBefore)
      .mockResolvedValueOnce(eventAfter);
    jest.spyOn(VolunteerModel, "findById").mockResolvedValue({ id: 2, name: "Bruno" });
    jest.spyOn(EventModel, "findEnrollment").mockResolvedValue(null);
    jest.spyOn(EventModel, "countActiveVolunteers").mockResolvedValue(1);
    const addSpy = jest.spyOn(EventModel, "addVolunteer").mockResolvedValue({
      eventId: 1,
      volunteerId: 2,
    });

    const result = await EventService.enrollVolunteer(1, 2);

    expect(addSpy).toHaveBeenCalledWith(1, 2);
    expect(result.currentVolunteers).toBe(2);
  });

  it("deve lançar BadRequestError ao inscrever voluntário em evento lotado", async () => {
    jest.spyOn(EventModel, "findById").mockResolvedValue({
      id: 3,
      title: "Mutirão Ambiental",
      maxVolunteers: 2,
      currentVolunteers: 2,
    });
    jest.spyOn(VolunteerModel, "findById").mockResolvedValue({ id: 4, name: "Fernanda" });
    jest.spyOn(EventModel, "findEnrollment").mockResolvedValue(null);
    jest.spyOn(EventModel, "countActiveVolunteers").mockResolvedValue(2);

    await expect(EventService.enrollVolunteer(3, 4)).rejects.toThrow(BadRequestError);
  });

  it("deve lançar ConflictError ao tentar inscrever voluntário já inscrito no mesmo evento", async () => {
    jest.spyOn(EventModel, "findById").mockResolvedValue({
      id: 1,
      title: "Doação de Sangue",
      maxVolunteers: 10,
      currentVolunteers: 1,
    });
    jest.spyOn(VolunteerModel, "findById").mockResolvedValue({ id: 1, name: "Ana" });
    jest.spyOn(EventModel, "findEnrollment").mockResolvedValue({ eventId: 1, volunteerId: 1 });

    await expect(EventService.enrollVolunteer(1, 1)).rejects.toThrow(ConflictError);
  });
});
