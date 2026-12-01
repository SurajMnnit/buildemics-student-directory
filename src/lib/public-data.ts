import "server-only";
import { cache } from "react";
import { prisma } from "./db";
import { publicWhere, toPublic, type PublicProfile } from "./profile";
import { siteUrl } from "./site";

export const getPublicProfile = cache(async (slug: string) => {
  const p = await prisma.profile.findFirst({ where: { slug, ...publicWhere } });
  return p ? toPublic(p) : null;
});

export async function getAllPublicProfiles() {
  const rows = await prisma.profile.findMany({
    where: publicWhere,
    orderBy: [{ isResearcher: "desc" }, { updatedAt: "desc" }],
  });
  return rows.map(toPublic);
}

/** schema.org Person, built only from fields the student made public. */
export function personJsonLd(p: PublicProfile) {
  const url = siteUrl(`/students/${p.slug}`);
  const person: Record<string, unknown> = {
    "@type": "Person",
    "@id": `${url}#person`,
    name: p.name,
    url,
    description: p.bio || p.headline,
    jobTitle: p.headline || undefined,
    knowsAbout: [...p.subjects, ...p.skills],
    image: siteUrl(`/students/${p.slug}/opengraph-image`),
    sameAs: p.links.map((l) => l.url),
    email: p.email ? `mailto:${p.email}` : undefined,
    address: p.location ? { "@type": "PostalAddress", addressLocality: p.location } : undefined,
    affiliation: p.school ? { "@type": "EducationalOrganization", name: p.school } : undefined,
    memberOf: p.isResearcher
      ? { "@type": "Organization", name: "Buildemics", url: "https://buildemics.com" }
      : undefined,
    award: p.isResearcher ? `Buildemics Researcher${p.researchProgram ? ` — ${p.researchProgram}` : ""}` : undefined,
    subjectOf: [
      ...p.research.map((r) => ({
        "@type": "ScholarlyArticle",
        name: r.title,
        abstract: r.summary || undefined,
        url: r.link || undefined,
        datePublished: r.year || undefined,
        author: { "@id": `${url}#person` },
      })),
      ...p.projects.map((pr) => ({
        "@type": "CreativeWork",
        name: pr.title,
        description: pr.summary || undefined,
        url: pr.link || undefined,
        keywords: pr.tech.join(", ") || undefined,
        creator: { "@id": `${url}#person` },
      })),
    ],
  };
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url,
    name: `${p.name} — Buildemics Student Directory`,
    dateModified: p.updatedAt.toISOString(),
    isPartOf: { "@type": "WebSite", name: "Buildemics Student Directory", url: siteUrl("/") },
    mainEntity: person,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Directory", item: siteUrl("/") },
        { "@type": "ListItem", position: 2, name: p.name, item: url },
      ],
    },
  };
}

/** Plain-markdown rendering of a profile for LLMs (used by llms-full.txt and /students/<slug>.md). */
export function profileMarkdown(p: PublicProfile) {
  const lines: string[] = [];
  lines.push(`# ${p.name}`);
  if (p.headline) lines.push("", `> ${p.headline}`);
  const facts = [
    p.isResearcher && `**Buildemics Researcher**${p.researchProgram ? ` (${p.researchProgram})` : ""}`,
    p.school && `School: ${p.school}`,
    p.grade && `Grade: ${p.grade}`,
    p.location && `Location: ${p.location}`,
    p.email && `Contact: ${p.email}`,
  ].filter(Boolean);
  if (facts.length) lines.push("", ...facts.map((f) => `- ${f}`));
  lines.push("", `Profile URL: ${siteUrl(`/students/${p.slug}`)}`);
  if (p.bio) lines.push("", "## About", "", p.bio);
  if (p.subjects.length) lines.push("", "## Subjects", "", p.subjects.join(", "));
  if (p.skills.length) lines.push("", "## Skills", "", p.skills.join(", "));
  if (p.research.length) {
    lines.push("", "## Research");
    for (const r of p.research) {
      lines.push("", `### ${r.title}`);
      const meta = [r.mentor && `Mentor: ${r.mentor}`, r.year && `Year: ${r.year}`, r.link && `Link: ${r.link}`].filter(Boolean);
      if (meta.length) lines.push(meta.join(" · "));
      if (r.summary) lines.push("", r.summary);
    }
  }
  if (p.projects.length) {
    lines.push("", "## Projects");
    for (const pr of p.projects) {
      lines.push("", `### ${pr.title}`);
      const meta = [pr.tech.length && `Tech: ${pr.tech.join(", ")}`, pr.link && `Link: ${pr.link}`].filter(Boolean);
      if (meta.length) lines.push(meta.join(" · "));
      if (pr.summary) lines.push("", pr.summary);
    }
  }
  if (p.links.length) lines.push("", "## Links", "", ...p.links.map((l) => `- [${l.label}](${l.url})`));
  lines.push("", `_Last updated ${p.updatedAt.toISOString().slice(0, 10)}. Published with the student's consent._`);
  return lines.join("\n");
}
