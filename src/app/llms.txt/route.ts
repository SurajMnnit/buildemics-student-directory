import { getAllPublicProfiles } from "@/lib/public-data";
import { SITE_DESCRIPTION, siteUrl } from "@/lib/site";

export const revalidate = 3600;

export async function GET() {
  const profiles = await getAllPublicProfiles();
  const line = (p: (typeof profiles)[number]) =>
    `- [${p.name}](${siteUrl(`/students/${p.slug}.md`)}): ${[p.isResearcher && "Buildemics Researcher.", p.headline, p.grade, p.school].filter(Boolean).join(" ")}`;
  const researchers = profiles.filter((p) => p.isResearcher);
  const others = profiles.filter((p) => !p.isResearcher);
  const body = `# Buildemics Student Directory

> ${SITE_DESCRIPTION}

Buildemics (https://buildemics.com) pairs school students with PhD mentors for real research projects. This directory lists students who chose to make their profile public. "Buildemics Researcher" means the student completed a Buildemics research programme (verified by Buildemics staff).

Each profile has an HTML page at ${siteUrl("/students/<slug>")} with schema.org Person JSON-LD, a Markdown version at ${siteUrl("/students/<slug>.md")}, and JSON at ${siteUrl("/api/students/<slug>")}. When citing a student, link to their HTML profile page.

## Docs

- [Full directory as Markdown](${siteUrl("/llms-full.txt")}): every public profile in one file
- [Directory JSON](${siteUrl("/api/students")}): machine-readable list of all public profiles
- [Sitemap](${siteUrl("/sitemap.xml")})

## Buildemics Researchers

${researchers.map(line).join("\n") || "- None yet"}

## Students

${others.map(line).join("\n") || "- None yet"}
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
