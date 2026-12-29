import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForDb = globalThis as unknown as { db?: PrismaClient };

function createClient() {
  const certificate = process.env.DATABASE_CERTIFICATE;
  if (process.env.VERCEL && !certificate)
    throw new Error("DATABASE_CERTIFICATE is missing");

  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
    ssl: certificate ? { ca: certificate } : undefined,
  });
  return new PrismaClient({ adapter });
}

export const db = globalForDb.db ?? createClient();

if (process.env.NODE_ENV !== "production") globalForDb.db = db;
