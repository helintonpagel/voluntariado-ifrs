import "dotenv/config";

const requiredEnvVars = ["DATABASE_URL", "JWT_SECRET"];

for (const key of requiredEnvVars) {
  const value = process.env[key];
  if (value === undefined || value.trim() === "") {
    throw new Error(`Variável de ambiente obrigatória ausente ou vazia: "${key}".`);
  }
}

const rawPort = process.env.PORT;
const port = rawPort !== undefined && rawPort.trim() !== "" ? Number(rawPort) : 3000;

if (!Number.isInteger(port) || port <= 0) {
  throw new Error(`Variável de ambiente "PORT" inválida: "${rawPort}".`);
}

/**
 * Configurações centralizadas e imutáveis da aplicação.
 */
export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? "development",
  port,
  databaseUrl: process.env.DATABASE_URL,
  logLevel: process.env.LOG_LEVEL ?? "info",
  jwt: Object.freeze({
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN ?? "1d",
  }),
});
