import { getCurrentUser } from "@/lib/auth";
import { aiEnabled, candidateModels, expandQuery } from "@/lib/ai";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Admin-only: which Gemini models are in use and how fast a tiny call is. */
export async function GET(req: Request) {
  const me = await getCurrentUser();
  if (!me?.isAdmin) return Response.json({ error: "Forbidden" }, { status: 403 });
  if (new URL(req.url).searchParams.get("errors")) {
    const { prisma } = await import("@/lib/db");
    const rows = await prisma.searchExpansion.findMany({ where: { query: { startsWith: "__err__" } }, orderBy: { createdAt: "desc" }, take: 10 });
    return Response.json(rows.map((r) => r.terms));
  }
  if (!aiEnabled()) return Response.json({ enabled: false });
  const t0 = Date.now();
  const models = await candidateModels();
  const t1 = Date.now();
  try {
    const terms = await expandQuery("climate research");
    return Response.json({ enabled: true, models, listMs: t1 - t0, callMs: Date.now() - t1, terms });
  } catch (e) {
    return Response.json({ enabled: true, models, listMs: t1 - t0, callMs: Date.now() - t1, error: String(e instanceof Error && "detail" in e ? (e as { detail: string }).detail : e) });
  }
}
