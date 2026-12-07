import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./docs/swagger.js";
import { requestLogger } from "./middlewares/requestLogger.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { authRoutes } from "./routes/authRoutes.js";
import { dashboardRoutes } from "./routes/dashboardRoutes.js";
import { eventRoutes } from "./routes/eventRoutes.js";
import { volunteerRoutes } from "./routes/volunteerRoutes.js";

export const app = express();

app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.get("/health", (_req, res) => {
  return res.status(200).json({
    status: "ok",
    message: "API de Voluntariado do IFRS está online.",
  });
});

app.use("/auth", authRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/events", eventRoutes);
app.use("/volunteers", volunteerRoutes);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use((_req, res) => {
  return res.status(404).json({ error: "Rota não encontrada." });
});

app.use(errorHandler);
