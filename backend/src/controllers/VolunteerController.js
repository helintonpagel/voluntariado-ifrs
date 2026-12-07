import { VolunteerService } from "../services/VolunteerService.js";

/**
 * Camada Controller responsável pelas requisições HTTP de Voluntários.
 */
export class VolunteerController {
  /**
   * Lista todos os voluntários ativos (GET /volunteers).
   * @param {import("express").Request} _req
   * @param {import("express").Response} res
   */
  static async findAll(_req, res) {
    const volunteers = await VolunteerService.listVolunteers();
    return res.status(200).json(volunteers);
  }

  /**
   * Busca um voluntário pelo ID (GET /volunteers/:id).
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  static async findById(req, res) {
    const volunteer = await VolunteerService.getVolunteerById(req.params.id);
    return res.status(200).json(volunteer);
  }

  /**
   * Cadastra um novo voluntário (POST /volunteers).
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  static async create(req, res) {
    const created = await VolunteerService.createVolunteer(req.body ?? {});
    return res.status(201).json(created);
  }

  /**
   * Atualiza um voluntário existente (PUT /volunteers/:id).
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  static async update(req, res) {
    const updated = await VolunteerService.updateVolunteer(req.params.id, req.body ?? {});
    return res.status(200).json(updated);
  }

  /**
   * Exclui logicamente um voluntário (DELETE /volunteers/:id).
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  static async delete(req, res) {
    await VolunteerService.deleteVolunteer(req.params.id);
    return res.status(204).send();
  }
}
