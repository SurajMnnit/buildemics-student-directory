import "server-only";
import { unstable_cache } from "next/cache";
import { prisma } from "./db";
import { aiEnabled, expandQuery } from "./ai";
import { publicWhere, toPublic, type PublicProfile } from "./profile";

export type DirectoryFilters = {
  q?: string;
  skill?: string;
  subject?: string;
  grade?: string;
};

const STOP = new Set(["the", "a", "an", "and", "or", "of", "in", "on", "for", "with", "who", "did", "do", "students", "student", "that", "to", "is", "are", "doing", "worked", "work", "me", "show", "find"]);

function tokens(s: string) {
  return s
    .toLowerCase()
    .split(/[^a-z0-9+#.]+/)
    .filter((t) => t.length > 1 && !STOP.has(t));
}

async function getExpansion(q: string): Promise<string[]> {
  const key = q.trim().toLowerCase().slice(0, 200);
  if (!key || !aiEnabled()) return [];
  const cached = await prisma.searchExpansion.findUnique({ where: { query: key } });
  if (cached) return cached.terms;
  try {
    // Attach a catch up front so a late failure after the timeout can never become an
    // unhandled rejection (which crashes the serverless function).
    const call = expandQuery(key).catch(() => [] as string[]);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<string[]>((resolve) => {
      timer = setTimeout(() => resolve([]), 7000);
    });
    const terms = await Promise.race([call, timeout]);
    clearTimeout(timer);
    if (terms.length) {
      await prisma.searchExpansion
        .upsert({ where: { query: key }, create: { query: key, terms }, update: { terms } })
        .catch(() => undefined); // concurrent first searches can race on the unique key
    }
    return terms;
  } catch {
    return []; // fall back to keyword search
  }
}

type Row = { profile: PublicProfile; score: number; matched: string[] };

export async function searchDirectory(filters: DirectoryFilters, opts: { semantic?: boolean } = {}) {
  const rows = await prisma.profile.findMany({ where: publicWhere });
  const q = (filters.q ?? "").trim();
  const qTokens = tokens(q);
  const expansion = q && opts.semantic !== false ? await getExpansion(q).catch(() => []) : [];

  const results: Row[] = [];
  for (const raw of rows) {
    const p = toPublic(raw);
    const text = raw.searchText;

    if (filters.skill && !p.skills.some((s) => s.toLowerCase() === filters.skill!.toLowerCase())) continue;
    if (filters.subject && !p.subjects.some((s) => s.toLowerCase() === filters.subject!.toLowerCase())) continue;
    if (filters.grade && (p.grade ?? "").toLowerCase() !== filters.grade.toLowerCase()) continue;

    let score = 0;
    const matched: string[] = [];
    if (q) {
      const strong = [p.name, ...p.skills, ...p.subjects, p.headline].join(" ").toLowerCase();
      if (text.includes(q.toLowerCase())) score += 6;
      for (const t of qTokens) {
        if (strong.includes(t)) { score += 3; matched.push(t); }
        else if (text.includes(t)) { score += 2; matched.push(t); }
      }
      for (const t of expansion) {
        if (text.includes(t)) { score += strong.includes(t) ? 1.5 : 1; matched.push(t); }
      }
      if (score === 0) continue;
    }
    results.push({ profile: p, score, matched: [...new Set(matched)].slice(0, 5) });
  }

  // Buildemics Researchers first, then relevance, then most recently updated.
  results.sort(
    (a, b) =>
      Number(b.profile.isResearcher) - Number(a.profile.isResearcher) ||
      b.score - a.score ||
      b.profile.updatedAt.getTime() - a.profile.updatedAt.getTime(),
  );

  return { results, expansion, total: rows.length };
}

/** Facet values for the filter dropdowns (public profiles only). */
export const getFacets = unstable_cache(
  async () => {
    const rows = await prisma.profile.findMany({ where: publicWhere });
    const count = (xs: string[]) => {
      const m = new Map<string, number>();
      for (const x of xs) if (x) m.set(x, (m.get(x) ?? 0) + 1);
      return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([v]) => v);
    };
    const pubs = rows.map(toPublic);
    return {
      skills: count(pubs.flatMap((p) => p.skills)).slice(0, 40),
      subjects: count(pubs.flatMap((p) => p.subjects)),
      grades: count(pubs.map((p) => p.grade ?? "")),
    };
  },
  ["facets"],
  { revalidate: 60, tags: ["directory"] },
);
