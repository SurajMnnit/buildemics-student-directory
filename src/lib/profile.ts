import { z } from "zod";
import type { Profile } from "@prisma/client";

const url = z.string().trim().max(500);

export const ResearchItem = z.object({
  title: z.string().trim().max(200),
  summary: z.string().trim().max(1200).default(""),
  mentor: z.string().trim().max(120).default(""),
  year: z.string().trim().max(20).default(""),
  link: url.default(""),
});
export const ProjectItem = z.object({
  title: z.string().trim().max(200),
  summary: z.string().trim().max(1200).default(""),
  tech: z.array(z.string().trim().max(40)).max(20).default([]),
  link: url.default(""),
});
export const LinkItem = z.object({
  label: z.string().trim().max(60),
  url,
});

/** Shape the student edits (and that the AI produces). */
export const ProfileDraft = z.object({
  name: z.string().trim().max(120).default(""),
  headline: z.string().trim().max(160).default(""),
  bio: z.string().trim().max(1500).default(""),
  school: z.string().trim().max(160).default(""),
  grade: z.string().trim().max(60).default(""),
  location: z.string().trim().max(120).default(""),
  contactEmail: z.string().trim().max(200).default(""),
  skills: z.array(z.string().trim().max(40)).max(30).default([]),
  subjects: z.array(z.string().trim().max(40)).max(12).default([]),
  research: z.array(ResearchItem).max(10).default([]),
  projects: z.array(ProjectItem).max(12).default([]),
  links: z.array(LinkItem).max(10).default([]),
});
export type ProfileDraft = z.infer<typeof ProfileDraft>;
export type ResearchItem = z.infer<typeof ResearchItem>;
export type ProjectItem = z.infer<typeof ProjectItem>;
export type LinkItem = z.infer<typeof LinkItem>;

export const PrivacySettings = z.object({
  showSchool: z.boolean(),
  showGrade: z.boolean(),
  showEmail: z.boolean(),
  showLinks: z.boolean(),
});

function arr<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : [];
}

export function draftFromProfile(p: Profile): ProfileDraft {
  return {
    name: p.name,
    headline: p.headline,
    bio: p.bio,
    school: p.school,
    grade: p.grade,
    location: p.location,
    contactEmail: p.contactEmail,
    skills: p.skills,
    subjects: p.subjects,
    research: arr<ResearchItem>(p.research),
    projects: arr<ProjectItem>(p.projects),
    links: arr<LinkItem>(p.links),
  };
}

/** Only http(s) links ever reach the public page. */
export function safeUrl(u: string): string | null {
  const s = u.trim();
  if (!s) return null;
  const withProto = /^https?:\/\//i.test(s) ? s : /^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(s) ? `https://${s}` : null;
  if (!withProto) return null;
  try {
    const parsed = new URL(withProto);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

/** What anyone on the internet may see. Applies the student's privacy choices. */
export type PublicProfile = {
  slug: string;
  name: string;
  headline: string;
  bio: string;
  school: string | null;
  grade: string | null;
  location: string;
  email: string | null;
  skills: string[];
  subjects: string[];
  research: ResearchItem[];
  projects: ProjectItem[];
  links: LinkItem[];
  isResearcher: boolean;
  researchProgram: string;
  updatedAt: Date;
};

export function toPublic(p: Profile): PublicProfile {
  const d = draftFromProfile(p);
  const clean = <T extends { link: string }>(xs: T[]) =>
    xs.map((x) => ({ ...x, link: p.showLinks ? safeUrl(x.link) ?? "" : "" }));
  return {
    slug: p.slug,
    name: d.name || "Buildemics student",
    headline: d.headline,
    bio: d.bio,
    school: p.showSchool && d.school ? d.school : null,
    grade: p.showGrade && d.grade ? d.grade : null,
    location: d.location,
    email: p.showEmail && d.contactEmail ? d.contactEmail : null,
    skills: d.skills,
    subjects: d.subjects,
    research: clean(d.research),
    projects: clean(d.projects),
    links: p.showLinks
      ? d.links.flatMap((l) => {
          const u = safeUrl(l.url);
          return u ? [{ label: l.label || new URL(u).hostname, url: u }] : [];
        })
      : [],
    isResearcher: p.isResearcher,
    researchProgram: p.researchProgram,
    updatedAt: p.updatedAt,
  };
}

/** Text used for directory search. Only includes fields that are public. */
export function buildSearchText(p: Profile): string {
  const pub = toPublic(p);
  return [
    pub.name,
    pub.headline,
    pub.bio,
    pub.school ?? "",
    pub.grade ?? "",
    pub.location,
    pub.skills.join(" "),
    pub.subjects.join(" "),
    pub.research.map((r) => `${r.title} ${r.summary}`).join(" "),
    pub.projects.map((r) => `${r.title} ${r.summary} ${r.tech.join(" ")}`).join(" "),
    pub.isResearcher ? "buildemics researcher" : "",
  ]
    .join(" ")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export const publicWhere = { consent: true, published: true } as const;

export function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]!.toUpperCase())
      .join("") || "B"
  );
}
