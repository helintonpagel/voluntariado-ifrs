import { logger } from "../config/logger.js";
import { VolunteerModel } from "../models/VolunteerModel.js";
import { parsePositiveInt } from "../utils/constants.js";
import { BadRequestError, ConflictError, NotFoundError } from "../utils/errors.js";

/**
 * Camada Service responsável pelas regras de negócio de Voluntários.
 */
export class VolunteerService {
  /**
   * Lista todos os voluntários ativos.
   * @returns {Promise<Array<Object>>}
   */
  static async listVolunteers() {
    return VolunteerModel.findAll();
  }

  /**
   * Busca um voluntário pelo ID ou lança NotFoundError.
   * @param {string|number} rawId - ID do voluntário.
   * @returns {Promise<Object>}
   */
  static async getVolunteerById(rawId) {
    const id = parsePositiveInt(rawId, "ID do voluntário");
    const volunteer = await VolunteerModel.findById(id);

    if (!volunteer) {
      throw new NotFoundError("Voluntário não encontrado.");
    }

    return volunteer;
  }

  /**
   * Valida e normaliza os campos de um voluntário.
   * @param {Object} data
   * @returns {{ name: string, email: string, phone: string|null }}
   */
  static #validateVolunteerPayload(data) {
    const errors = [];

    if (!data.name || typeof data.name !== "string" || data.name.trim() === "") {
      errors.push("O nome do voluntário é obrigatório.");
    }

    if (!data.email || typeof data.email !== "string" || !data.email.includes("@")) {
      errors.push("Um e-mail válido é obrigatório.");
    }

    if (errors.length > 0) {
      throw new BadRequestError("Dados inválidos para o voluntário.", errors);
    }

    return {
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone ? String(data.phone).trim() : null,
    };
  }

  /**
   * Cadastra um novo voluntário validando unicidade de e-mail entre registros ativos.
   * @param {Object} data - Dados do voluntário.
   * @returns {Promise<Object>}
   */
  static async createVolunteer(data) {
    const validatedData = VolunteerService.#validateVolunteerPayload(data);

    const existingEmail = await VolunteerModel.findByEmail(validatedData.email);
    if (existingEmail) {
      throw new ConflictError("Já existe um voluntário ativo cadastrado com este e-mail.");
    }

    const created = await VolunteerModel.create(validatedData);
    logger.info("Voluntário cadastrado", { volunteerId: created.id, email: created.email });
    return created;
  }

  /**
   * Atualiza os dados cadastrais de um voluntário existente.
   * @param {string|number} rawId - ID do voluntário.
   * @param {Object} data - Novos dados.
   * @returns {Promise<Object>}
   */
  static async updateVolunteer(rawId, data) {
    const existingVolunteer = await VolunteerService.getVolunteerById(rawId);

    const merged = {
      name: data.name ?? existingVolunteer.name,
      email: data.email ?? existingVolunteer.email,
      phone: data.phone !== undefined ? data.phone : existingVolunteer.phone,
    };

    const validatedData = VolunteerService.#validateVolunteerPayload(merged);

    if (validatedData.email !== existingVolunteer.email) {
      const emailInUse = await VolunteerModel.findByEmail(validatedData.email);
      if (emailInUse && emailInUse.id !== existingVolunteer.id) {
        throw new ConflictError("Já existe outro voluntário ativo cadastrado com este e-mail.");
      }
    }

    const updated = await VolunteerModel.update(existingVolunteer.id, validatedData);
    logger.info("Voluntário atualizado", { volunteerId: updated.id });
    return updated;
  }

  /**
   * Realiza a exclusão lógica (soft delete) de um voluntário.
   * @param {string|number} rawId - ID do voluntário.
   * @returns {Promise<void>}
   */
  static async deleteVolunteer(rawId) {
    const existingVolunteer = await VolunteerService.getVolunteerById(rawId);
    await VolunteerModel.softDelete(existingVolunteer.id);
    logger.info("Voluntário excluído logicamente", { volunteerId: existingVolunteer.id });
  }
}
