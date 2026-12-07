import { app } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { prisma, testDatabaseConnection } from "./config/prisma.js";

let server;

async function startServer() {
  try {
    await testDatabaseConnection();

    server = app.listen(env.port, () => {
      logger.info(`Servidor rodando em http://localhost:${env.port}`, {
        port: env.port,
        environment: env.nodeEnv,
      });
    });
  } catch (error) {
    logger.error("Falha crítica ao iniciar o servidor", {
      message: error.message,
      stack: error.stack,
    });
    await prisma.$disconnect();
    process.exit(1);
  }
}

async function shutdown(signal) {
  logger.info(`Sinal ${signal} recebido. Encerrando servidor...`);

  if (server) {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
    return;
  }

  await prisma.$disconnect();
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
