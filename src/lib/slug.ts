import { prisma } from "./db";

export function slugify(s: string) {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

/** Unique, human-readable slug like "aanya-sharma" or "aanya-sharma-2". */
export async function uniqueSlug(base: string, excludeProfileId?: string) {
  const root = slugify(base) || "student";
  for (let i = 0; i < 50; i++) {
    const candidate = i === 0 ? root : `${root}-${i + 1}`;
    const hit = await prisma.profile.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!hit || hit.id === excludeProfileId) return candidate;
  }
  return `${root}-${Date.now().toString(36)}`;
}
