import { getPublicProfile, personJsonLd } from "@/lib/public-data";

export const revalidate = 3600;

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const p = await getPublicProfile((await params).slug);
  if (!p) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ ...p, jsonLd: personJsonLd(p) }, { headers: { "access-control-allow-origin": "*" } });
}
