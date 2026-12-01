// Resolves database env vars from whichever provider is connected
// (Prisma Postgres on Vercel, Neon, Supabase, plain Postgres) and runs the given command.
// Usage: node scripts/db-env.mjs prisma migrate deploy
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

// Local dev: load .env (Vercel injects env vars directly).
if (existsSync(".env") && process.loadEnvFile) process.loadEnvFile(".env");

const env = { ...process.env };
const isPg = (v) => Boolean(v && /^postgres(ql)?:\/\//.test(v));
// Also accept integrations connected with a custom prefix, e.g. STORAGE_DATABASE_URL, STORAGE_POSTGRES_URL.
const prefixed = (suffix) => Object.keys(env).filter((k) => k.endsWith(suffix) && k !== suffix).sort().map((k) => env[k]);
const pick = (...keys) =>
  [...keys.map((k) => env[k]), ...keys.flatMap((k) => prefixed(k)), ...prefixed("_URL")].find(isPg);

env.DATABASE_URL = pick("DATABASE_URL", "POSTGRES_PRISMA_URL", "POSTGRES_URL") ?? env.DATABASE_URL;
env.DIRECT_URL = pick("DIRECT_URL", "DATABASE_URL_UNPOOLED", "POSTGRES_URL_NON_POOLING", "DATABASE_URL", "POSTGRES_URL") ?? env.DATABASE_URL;

// Neon wins when connected (any prefix): pooled endpoint for the app, direct one for migrations.
const neon = Object.keys(env).sort().map((k) => env[k]).filter((v) => isPg(v) && /neon\.tech/.test(v));
if (neon.length) {
  const pooled = neon.find((v) => /-pooler\./.test(v));
  const direct = neon.find((v) => !/-pooler\./.test(v));
  env.DATABASE_URL = pooled ?? direct;
  env.DIRECT_URL = direct ?? pooled;
}

if (!env.DATABASE_URL) {
  console.error("No Postgres URL found. Set DATABASE_URL (or connect Prisma Postgres / Neon in Vercel).");
  process.exit(1);
}
const [cmd, ...args] = process.argv.slice(2);
const r = spawnSync(cmd, args, { stdio: "inherit", env, shell: process.platform === "win32" });
process.exit(r.status ?? 1);
