import { PrismaClient } from "@prisma/client";

const isPg = (v?: string) => Boolean(v && /^postgres(ql)?:\/\//.test(v));

/** Accepts the env vars set by Prisma Postgres (Vercel), Neon or a plain DATABASE_URL. */
const KEYS = ["DATABASE_URL", "POSTGRES_PRISMA_URL", "POSTGRES_URL"];
// Integrations can be connected with a custom prefix (e.g. STORAGE_DATABASE_URL), so look for those too.
const prefixed = (suffix: string) =>
  Object.keys(process.env).filter((k) => k.endsWith(suffix) && k !== suffix).sort().map((k) => process.env[k]);
const url = [
  ...KEYS.map((k) => process.env[k]),
  ...KEYS.flatMap(prefixed),
  ...prefixed("_URL"),
].find(isPg);
if (url && !process.env.DIRECT_URL) process.env.DIRECT_URL = url;

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient(url ? { datasourceUrl: url } : undefined);

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
