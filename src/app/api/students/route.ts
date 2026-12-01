import { getAllPublicProfiles } from "@/lib/public-data";
import { siteUrl } from "@/lib/site";

export const revalidate = 3600;

export async function GET() {
  const profiles = await getAllPublicProfiles();
  return Response.json(
    { count: profiles.length, students: profiles.map((p) => ({ ...p, url: siteUrl(`/students/${p.slug}`) })) },
    { headers: { "access-control-allow-origin": "*" } },
  );
}
