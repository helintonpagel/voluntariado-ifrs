import { prisma } from "../config/prisma.js";

/**
 * Camada Model responsável pelas operações de banco de dados de Event e vínculos N:N em event_volunteers.
 */
export class EventModel {
  /**
   * Formata um evento retornado pelo Prisma expondo contagem e lista de voluntários ativos.
   * @param {Object} event - Registro bruto do Prisma com eventVolunteers incluído.
   * @returns {Object} Evento formatado.
   */
  static #formatEvent(event) {
    const volunteers = (event.eventVolunteers ?? []).map((link) => ({
      id: link.volunteer.id,
      name: link.volunteer.name,
      email: link.volunteer.email,
      phone: link.volunteer.phone,
      enrolledAt: link.createdAt,
    }));

    return {
      id: event.id,
      title: event.title,
      description: event.description,
      date: event.date,
      location: event.location,
      maxVolunteers: event.maxVolunteers,
      currentVolunteers: volunteers.length,
      volunteers,
      createdAt: event.createdAt,
      updatedAt: event.updatedAt,
    };
  }

  /**
   * Lista todos os eventos ativos ordenados por data crescente.
   * @returns {Promise<Array<Object>>}
   */
  static async findAll() {
    const events = await prisma.event.findMany({
      where: { deletedAt: null },
      orderBy: { date: "asc" },
      include: {
        eventVolunteers: {
          where: { volunteer: { deletedAt: null } },
          include: { volunteer: true },
        },
      },
    });

    return events.map((event) => EventModel.#formatEvent(event));
  }

  /**
   * Busca um evento ativo pelo ID, incluindo voluntários ativos inscritos.
   * @param {number} id - ID do evento.
   * @returns {Promise<Object|null>}
   */
  static async findById(id) {
    const event = await prisma.event.findFirst({
      where: { id, deletedAt: null },
      include: {
        eventVolunteers: {
          where: { volunteer: { deletedAt: null } },
          include: { volunteer: true },
        },
      },
    });

    if (!event) {
      return null;
    }

    return EventModel.#formatEvent(event);
  }

  /**
   * Cria um novo evento no banco de dados.
   * @param {{ title: string, description: string|null, date: Date, location: string, maxVolunteers: number }} data
   * @returns {Promise<Object>}
   */
  static async create(data) {
    const created = await prisma.event.create({
      data,
      include: { eventVolunteers: { include: { volunteer: true } } },
    });

    return EventModel.#formatEvent(created);
  }

  /**
   * Atualiza os dados de um evento existente.
   * @param {number} id - ID do evento.
   * @param {{ title: string, description: string|null, date: Date, location: string, maxVolunteers: number }} data
   * @returns {Promise<Object>}
   */
  static async update(id, data) {
    const updated = await prisma.event.update({
      where: { id },
      data,
      include: {
        eventVolunteers: {
          where: { volunteer: { deletedAt: null } },
          include: { volunteer: true },
        },
      },
    });

    return EventModel.#formatEvent(updated);
  }

  /**
   * Realiza a exclusão lógica (soft delete) de um evento.
   * @param {number} id - ID do evento.
   * @returns {Promise<Object>}
   */
  static async softDelete(id) {
    return prisma.event.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  /**
   * Conta quantos voluntários ativos estão inscritos em um evento.
   * @param {number} eventId - ID do evento.
   * @returns {Promise<number>}
   */
  static async countActiveVolunteers(eventId) {
    return prisma.eventVolunteer.count({
      where: {
        eventId,
        volunteer: { deletedAt: null },
      },
    });
  }

  /**
   * Verifica se já existe vínculo entre o evento e o voluntário.
   * @param {number} eventId - ID do evento.
   * @param {number} volunteerId - ID do voluntário.
   * @returns {Promise<Object|null>}
   */
  static async findEnrollment(eventId, volunteerId) {
    return prisma.eventVolunteer.findUnique({
      where: {
        eventId_volunteerId: { eventId, volunteerId },
      },
    });
  }

  /**
   * Inscreve um voluntário em um evento na tabela pivô event_volunteers.
   * @param {number} eventId - ID do evento.
   * @param {number} volunteerId - ID do voluntário.
   * @returns {Promise<Object>}
   */
  static async addVolunteer(eventId, volunteerId) {
    return prisma.eventVolunteer.create({
      data: { eventId, volunteerId },
    });
  }

  /**
   * Remove a inscrição de um voluntário de um evento.
   * @param {number} eventId - ID do evento.
   * @param {number} volunteerId - ID do voluntário.
   * @returns {Promise<Object>}
   */
  static async removeVolunteer(eventId, volunteerId) {
    return prisma.eventVolunteer.delete({
      where: {
        eventId_volunteerId: { eventId, volunteerId },
      },
    });
  }
}
