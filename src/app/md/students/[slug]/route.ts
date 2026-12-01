import { getPublicProfile, profileMarkdown } from "@/lib/public-data";

export const revalidate = 3600;

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const p = await getPublicProfile((await params).slug);
  if (!p) return new Response("Not found", { status: 404 });
  return new Response(profileMarkdown(p), { headers: { "content-type": "text/markdown; charset=utf-8" } });
}
