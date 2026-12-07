import winston from "winston";
import { env } from "./env.js";

const structuredFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
);

/**
 * Logger estruturado da aplicação utilizando Winston.
 */
export const logger = winston.createLogger({
  level: env.logLevel,
  defaultMeta: { service: "voluntariado-ifrs-api" },
  format: structuredFormat,
  silent: env.nodeEnv === "test",
  transports: [
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
    new winston.transports.File({ filename: "logs/combined.log" }),
    new winston.transports.Console({
      format:
        env.nodeEnv === "production"
          ? structuredFormat
          : winston.format.combine(
              winston.format.colorize(),
              winston.format.timestamp({ format: "HH:mm:ss" }),
              winston.format.printf(({ timestamp, level, message, ...meta }) => {
                const extra = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : "";
                return `[${timestamp}] ${level}: ${message}${extra}`;
              }),
            ),
    }),
  ],
});
