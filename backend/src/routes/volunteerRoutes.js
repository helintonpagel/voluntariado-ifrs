import { Router } from "express";
import { VolunteerController } from "../controllers/VolunteerController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

export const volunteerRoutes = Router();

volunteerRoutes.get("/", VolunteerController.findAll);
volunteerRoutes.get("/:id", VolunteerController.findById);

volunteerRoutes.post("/", authenticateToken, VolunteerController.create);
volunteerRoutes.put("/:id", authenticateToken, VolunteerController.update);
volunteerRoutes.delete("/:id", authenticateToken, VolunteerController.delete);
