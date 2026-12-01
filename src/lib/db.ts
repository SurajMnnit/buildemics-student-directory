import { PrismaClient } from "@prisma/client";

const isPg = (v?: string) => Boolean(v && /^postgres(ql)?:\/\//.test(v));

/** Accepts the env vars set by Prisma Postgres (Vercel), Neon or a plain DATABASE_URL. */
const url = [process.env.DATABASE_URL, process.env.POSTGRES_PRISMA_URL, process.env.POSTGRES_URL].find(isPg);
if (url && !process.env.DIRECT_URL) process.env.DIRECT_URL = url;

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient(url ? { datasourceUrl: url } : undefined);

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
