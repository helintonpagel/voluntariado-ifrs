import { prisma } from "../config/prisma.js";

/**
 * Camada Model responsável pelas operações de banco de dados da entidade Volunteer.
 */
export class VolunteerModel {
  /**
   * Formata um voluntário expondo a lista de eventos ativos nos quais está inscrito.
   * @param {Object} volunteer - Registro bruto do Prisma com eventVolunteers incluído.
   * @returns {Object} Voluntário formatado.
   */
  static #formatVolunteer(volunteer) {
    const events = (volunteer.eventVolunteers ?? []).map((link) => ({
      id: link.event.id,
      title: link.event.title,
      date: link.event.date,
      location: link.event.location,
      enrolledAt: link.createdAt,
    }));

    return {
      id: volunteer.id,
      name: volunteer.name,
      email: volunteer.email,
      phone: volunteer.phone,
      events,
      createdAt: volunteer.createdAt,
      updatedAt: volunteer.updatedAt,
    };
  }

  /**
   * Lista todos os voluntários ativos ordenados alfabeticamente.
   * @returns {Promise<Array<Object>>}
   */
  static async findAll() {
    const volunteers = await prisma.volunteer.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
      include: {
        eventVolunteers: {
          where: { event: { deletedAt: null } },
          include: { event: true },
        },
      },
    });

    return volunteers.map((volunteer) => VolunteerModel.#formatVolunteer(volunteer));
  }

  /**
   * Busca um voluntário ativo pelo ID.
   * @param {number} id - ID do voluntário.
   * @returns {Promise<Object|null>}
   */
  static async findById(id) {
    const volunteer = await prisma.volunteer.findFirst({
      where: { id, deletedAt: null },
      include: {
        eventVolunteers: {
          where: { event: { deletedAt: null } },
          include: { event: true },
        },
      },
    });

    if (!volunteer) {
      return null;
    }

    return VolunteerModel.#formatVolunteer(volunteer);
  }

  /**
   * Busca um voluntário ativo pelo e-mail.
   * @param {string} email - E-mail do voluntário.
   * @returns {Promise<Object|null>}
   */
  static async findByEmail(email) {
    return prisma.volunteer.findFirst({
      where: { email, deletedAt: null },
    });
  }

  /**
   * Cadastra um novo voluntário no banco de dados.
   * @param {{ name: string, email: string, phone: string|null }} data
   * @returns {Promise<Object>}
   */
  static async create(data) {
    const created = await prisma.volunteer.create({
      data,
      include: { eventVolunteers: { include: { event: true } } },
    });

    return VolunteerModel.#formatVolunteer(created);
  }

  /**
   * Atualiza os dados cadastrais de um voluntário.
   * @param {number} id - ID do voluntário.
   * @param {{ name: string, email: string, phone: string|null }} data
   * @returns {Promise<Object>}
   */
  static async update(id, data) {
    const updated = await prisma.volunteer.update({
      where: { id },
      data,
      include: {
        eventVolunteers: {
          where: { event: { deletedAt: null } },
          include: { event: true },
        },
      },
    });

    return VolunteerModel.#formatVolunteer(updated);
  }

  /**
   * Realiza a exclusão lógica (soft delete) de um voluntário.
   * @param {number} id - ID do voluntário.
   * @returns {Promise<Object>}
   */
  static async softDelete(id) {
    return prisma.volunteer.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
