import { PrismaClient } from "@prisma/client";
import { logger } from "./logger.js";

/**
 * Instância única do Prisma Client para acesso ao banco de dados.
 */
export const prisma = new PrismaClient();

/**
 * Testa a conectividade com o banco de dados executando uma consulta simples.
 * @returns {Promise<void>}
 */
export async function testDatabaseConnection() {
  await prisma.$connect();
  await prisma.$queryRaw`SELECT 1`;
  logger.info("Conexão com o banco de dados estabelecida com sucesso via Prisma.");
}
