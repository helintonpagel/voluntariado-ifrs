import { Router } from "express";
import { AuthController } from "../controllers/AuthController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

export const dashboardRoutes = Router();

dashboardRoutes.get("/", authenticateToken, AuthController.getDashboard);
