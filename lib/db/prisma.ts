// 2026-05-19: Prisma v7 requiere driver adapter para MySQL (MariaDB compatible).
// El cliente se crea en tiempo de ejecución, no en build, para evitar errores con DATABASE_URL vacía.
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString || connectionString.includes("user:password@host")) {
    // En build time sin BD real, devolvemos un proxy vacío para no romper el build
    return new Proxy({} as PrismaClient, {
      get: () => () => Promise.reject(new Error("DATABASE_URL no configurada")),
    });
  }

  const url = new URL(connectionString);
  const adapter = new PrismaMariaDb({
    host: url.hostname,
    port: parseInt(url.port || "3306"),
    user: url.username,
    password: decodeURIComponent(url.password),
    database: url.pathname.slice(1),
    connectionLimit: 5,
  });

  return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
