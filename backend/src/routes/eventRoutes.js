import { Router } from "express";
import { EventController } from "../controllers/EventController.js";
import { authenticateToken, authorizeAdmin } from "../middlewares/authMiddleware.js";

export const eventRoutes = Router();

eventRoutes.get("/", EventController.findAll);
eventRoutes.get("/:id", EventController.findById);

eventRoutes.post("/", authenticateToken, authorizeAdmin, EventController.create);
eventRoutes.put("/:id", authenticateToken, authorizeAdmin, EventController.update);
eventRoutes.delete("/:id", authenticateToken, authorizeAdmin, EventController.delete);

eventRoutes.post("/:id/volunteers", authenticateToken, EventController.enrollVolunteer);
eventRoutes.delete(
  "/:id/volunteers/:volunteerId",
  authenticateToken,
  EventController.unenrollVolunteer,
);
