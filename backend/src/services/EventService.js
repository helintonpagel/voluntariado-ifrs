import { logger } from "../config/logger.js";
import { EventModel } from "../models/EventModel.js";
import { VolunteerModel } from "../models/VolunteerModel.js";
import { parsePositiveInt } from "../utils/constants.js";
import { BadRequestError, ConflictError, NotFoundError } from "../utils/errors.js";

/**
 * Camada Service responsável pelas regras de negócio de Eventos e Inscrições.
 */
export class EventService {
  /**
   * Lista todos os eventos ativos.
   * @returns {Promise<Array<Object>>}
   */
  static async listEvents() {
    return EventModel.findAll();
  }

  /**
   * Busca um evento pelo ID ou lança NotFoundError.
   * @param {string|number} rawId - ID do evento.
   * @returns {Promise<Object>}
   */
  static async getEventById(rawId) {
    const id = parsePositiveInt(rawId, "ID do evento");
    const event = await EventModel.findById(id);

    if (!event) {
      throw new NotFoundError("Evento não encontrado.");
    }

    return event;
  }

  /**
   * Valida os campos de criação/atualização de evento e retorna dados normalizados.
   * @param {Object} data
   * @returns {{ title: string, description: string|null, date: Date, location: string, maxVolunteers: number }}
   */
  static #validateEventPayload(data) {
    const errors = [];

    if (!data.title || typeof data.title !== "string" || data.title.trim() === "") {
      errors.push("O título do evento é obrigatório.");
    }

    if (!data.location || typeof data.location !== "string" || data.location.trim() === "") {
      errors.push("O local do evento é obrigatório.");
    }

    const parsedDate = data.date ? new Date(data.date) : null;
    if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
      errors.push("A data do evento é obrigatória e deve ser válida.");
    }

    const parsedMax = Number(data.maxVolunteers);
    if (!Number.isInteger(parsedMax) || parsedMax <= 0) {
      errors.push("O limite máximo de voluntários deve ser um número inteiro maior que zero.");
    }

    if (errors.length > 0) {
      throw new BadRequestError("Dados inválidos para o evento.", errors);
    }

    return {
      title: data.title.trim(),
      description: data.description ? String(data.description).trim() : null,
      date: parsedDate,
      location: data.location.trim(),
      maxVolunteers: parsedMax,
    };
  }

  /**
   * Valida e cria um novo evento social.
   * @param {Object} data - Dados do evento.
   * @returns {Promise<Object>}
   */
  static async createEvent(data) {
    const validatedData = EventService.#validateEventPayload(data);
    const created = await EventModel.create(validatedData);

    logger.info("Evento criado", { eventId: created.id, title: created.title });
    return created;
  }

  /**
   * Valida e atualiza um evento existente, impedindo redução de vagas abaixo do total inscrito.
   * @param {string|number} rawId - ID do evento.
   * @param {Object} data - Dados atualizados.
   * @returns {Promise<Object>}
   */
  static async updateEvent(rawId, data) {
    const existingEvent = await EventService.getEventById(rawId);

    const merged = {
      title: data.title ?? existingEvent.title,
      description: data.description !== undefined ? data.description : existingEvent.description,
      date: data.date ?? existingEvent.date,
      location: data.location ?? existingEvent.location,
      maxVolunteers:
        data.maxVolunteers !== undefined ? data.maxVolunteers : existingEvent.maxVolunteers,
    };

    const validatedData = EventService.#validateEventPayload(merged);

    if (validatedData.maxVolunteers < existingEvent.currentVolunteers) {
      throw new BadRequestError(
        `Não é possível reduzir o limite para ${validatedData.maxVolunteers}, pois o evento já possui ${existingEvent.currentVolunteers} voluntário(s) inscrito(s).`,
      );
    }

    const updated = await EventModel.update(existingEvent.id, validatedData);
    logger.info("Evento atualizado", { eventId: updated.id });
    return updated;
  }

  /**
   * Realiza a exclusão lógica de um evento existente.
   * @param {string|number} rawId - ID do evento.
   * @returns {Promise<void>}
   */
  static async deleteEvent(rawId) {
    const existingEvent = await EventService.getEventById(rawId);
    await EventModel.softDelete(existingEvent.id);
    logger.info("Evento excluído logicamente", { eventId: existingEvent.id });
  }

  /**
   * Inscreve um voluntário em um evento respeitando o limite máximo de vagas e evitando duplicidade.
   * @param {string|number} rawEventId - ID do evento.
   * @param {string|number} rawVolunteerId - ID do voluntário.
   * @returns {Promise<Object>} Evento atualizado após a inscrição.
   */
  static async enrollVolunteer(rawEventId, rawVolunteerId) {
    const event = await EventService.getEventById(rawEventId);
    const volunteerId = parsePositiveInt(rawVolunteerId, "ID do voluntário");

    const volunteer = await VolunteerModel.findById(volunteerId);
    if (!volunteer) {
      throw new NotFoundError("Voluntário não encontrado.");
    }

    const existingEnrollment = await EventModel.findEnrollment(event.id, volunteer.id);
    if (existingEnrollment) {
      throw new ConflictError("Este voluntário já está inscrito neste evento.");
    }

    const currentCount = await EventModel.countActiveVolunteers(event.id);
    if (currentCount >= event.maxVolunteers) {
      throw new BadRequestError(
        `Limite máximo de voluntários atingido para o evento "${event.title}" (${event.maxVolunteers} vagas).`,
      );
    }

    await EventModel.addVolunteer(event.id, volunteer.id);

    logger.info("Voluntário inscrito em evento", {
      eventId: event.id,
      volunteerId: volunteer.id,
    });

    return EventModel.findById(event.id);
  }

  /**
   * Remove a inscrição de um voluntário em um evento.
   * @param {string|number} rawEventId - ID do evento.
   * @param {string|number} rawVolunteerId - ID do voluntário.
   * @returns {Promise<void>}
   */
  static async unenrollVolunteer(rawEventId, rawVolunteerId) {
    const event = await EventService.getEventById(rawEventId);
    const volunteerId = parsePositiveInt(rawVolunteerId, "ID do voluntário");

    const existingEnrollment = await EventModel.findEnrollment(event.id, volunteerId);
    if (!existingEnrollment) {
      throw new NotFoundError("Inscrição não encontrada para este voluntário e evento.");
    }

    await EventModel.removeVolunteer(event.id, volunteerId);
    logger.info("Inscrição de voluntário removida do evento", {
      eventId: event.id,
      volunteerId,
    });
  }
}
