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

/**
 * Prisma Postgres also provides a pooled HTTP endpoint (prisma+postgres://…, usually
 * PRISMA_DATABASE_URL or <PREFIX>_PRISMA_DATABASE_URL). Serverless functions should use it:
 * direct TCP connections are capped and get refused when many instances run at once.
 */
const pooledUrl = Object.entries(process.env)
  .filter(([k, v]) => /DATABASE_URL$/.test(k) && v && /^prisma(\+postgres)?:\/\//.test(v))
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, v]) => v as string)[0];
if (url && !process.env.DIRECT_URL) process.env.DIRECT_URL = url;

/** Neon wins when connected (any prefix); its "-pooler" endpoint is built for serverless. */
const neonUrls = Object.keys(process.env)
  .sort()
  .map((k) => process.env[k])
  .filter((v): v is string => isPg(v) && /neon\.tech/.test(v!));
const neonUrl = neonUrls.find((v) => /-pooler\./.test(v)) ?? neonUrls[0];

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/**
 * Serverless: every function instance opens its own pool, and hosted Postgres plans cap
 * total connections. Keep each instance's pool small unless the URL already says otherwise.
 */
function withPoolLimits(u: string) {
  try {
    const parsed = new URL(u);
    if (!parsed.searchParams.has("connection_limit")) parsed.searchParams.set("connection_limit", "5");
    // Hosted Postgres often sits behind a transaction-mode pooler (PgBouncer-style), where
    // Prisma's cached prepared statements collide between requests. Turn that cache off.
    if (!parsed.searchParams.has("pgbouncer")) parsed.searchParams.set("pgbouncer", "true");
    return parsed.toString();
  } catch {
    return u;
  }
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient(
    neonUrl
      ? { datasourceUrl: withPoolLimits(neonUrl) }
      : pooledUrl
        ? { datasourceUrl: pooledUrl }
        : url
          ? { datasourceUrl: withPoolLimits(url) }
          : undefined,
  );

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

/** Which database host the app is using (for the admin health check; no credentials). */
export function dbHost() {
  const u = neonUrl ?? pooledUrl ?? url;
  try {
    return u ? new URL(u.replace(/^prisma\+postgres:/, "https:")).hostname : "unknown";
  } catch {
    return "unknown";
  }
}
