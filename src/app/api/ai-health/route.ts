import { getCurrentUser } from "@/lib/auth";
import { aiEnabled, candidateModels, expandQuery } from "@/lib/ai";
import { dbHost } from "@/lib/db";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Admin-only: which Gemini models are in use and how fast a tiny call is. */
export async function GET() {
  const me = await getCurrentUser();
  if (!me?.isAdmin) return Response.json({ error: "Forbidden" }, { status: 403 });
  if (!aiEnabled()) return Response.json({ enabled: false });
  const t0 = Date.now();
  const models = await candidateModels();
  const t1 = Date.now();
  try {
    const terms = await expandQuery("climate research");
    return Response.json({ db: dbHost(), enabled: true, models, listMs: t1 - t0, callMs: Date.now() - t1, terms });
  } catch (e) {
    return Response.json({ db: dbHost(), enabled: true, models, listMs: t1 - t0, callMs: Date.now() - t1, error: String(e instanceof Error && "detail" in e ? (e as { detail: string }).detail : e) });
  }
}
