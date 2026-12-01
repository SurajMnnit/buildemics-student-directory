import { getAllPublicProfiles, profileMarkdown } from "@/lib/public-data";
import { SITE_DESCRIPTION } from "@/lib/site";

export const revalidate = 3600;

export async function GET() {
  const profiles = await getAllPublicProfiles();
  const header = `# Buildemics Student Directory — full profiles\n\n> ${SITE_DESCRIPTION}\n\n${profiles.length} public profiles. Buildemics Researchers are listed first.`;
  const body = [header, ...profiles.map((p) => profileMarkdown(p).replace(/^(#+) /gm, "#$1 "))].join("\n\n---\n\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
