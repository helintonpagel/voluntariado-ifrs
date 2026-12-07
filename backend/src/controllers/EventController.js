import { EventService } from "../services/EventService.js";

/**
 * Camada Controller responsável pelas requisições HTTP de Eventos e suas inscrições.
 */
export class EventController {
  /**
   * Lista todos os eventos ativos (GET /events).
   * @param {import("express").Request} _req
   * @param {import("express").Response} res
   */
  static async findAll(_req, res) {
    const events = await EventService.listEvents();
    return res.status(200).json(events);
  }

  /**
   * Busca um evento pelo ID (GET /events/:id).
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  static async findById(req, res) {
    const event = await EventService.getEventById(req.params.id);
    return res.status(200).json(event);
  }

  /**
   * Cria um novo evento (POST /events). Restrito a administradores.
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  static async create(req, res) {
    const created = await EventService.createEvent(req.body ?? {});
    return res.status(201).json(created);
  }

  /**
   * Atualiza um evento existente (PUT /events/:id). Restrito a administradores.
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  static async update(req, res) {
    const updated = await EventService.updateEvent(req.params.id, req.body ?? {});
    return res.status(200).json(updated);
  }

  /**
   * Exclui logicamente um evento (DELETE /events/:id). Restrito a administradores.
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  static async delete(req, res) {
    await EventService.deleteEvent(req.params.id);
    return res.status(204).send();
  }

  /**
   * Inscreve um voluntário em um evento (POST /events/:id/volunteers).
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  static async enrollVolunteer(req, res) {
    const { volunteerId } = req.body ?? {};
    const updatedEvent = await EventService.enrollVolunteer(req.params.id, volunteerId);
    return res.status(201).json(updatedEvent);
  }

  /**
   * Remove a inscrição de um voluntário de um evento (DELETE /events/:id/volunteers/:volunteerId).
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  static async unenrollVolunteer(req, res) {
    await EventService.unenrollVolunteer(req.params.id, req.params.volunteerId);
    return res.status(204).send();
  }
}
