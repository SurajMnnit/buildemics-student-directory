import { prisma } from "./db";

export async function logServerError(where: string, e: unknown) {
  try {
    const msg = e instanceof Error ? `${e.name}: ${e.message}\n${(e.stack ?? "").slice(0, 1500)}` : String(e);
    await prisma.searchExpansion.create({
      data: { query: `__err__${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, terms: [where, msg.slice(0, 3000)] },
    });
  } catch {
    /* ignore */
  }
}
