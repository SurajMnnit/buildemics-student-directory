import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { publicWhere } from "@/lib/profile";
import { siteUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rows = await prisma.profile.findMany({ where: publicWhere, select: { slug: true, updatedAt: true, isResearcher: true } });
  const latest = rows.reduce((d, r) => (r.updatedAt > d ? r.updatedAt : d), new Date(0));
  return [
    { url: siteUrl("/"), lastModified: rows.length ? latest : new Date(), changeFrequency: "daily", priority: 1 },
    { url: siteUrl("/llms.txt"), changeFrequency: "daily", priority: 0.3 },
    ...rows.map((r) => ({
      url: siteUrl(`/students/${r.slug}`),
      lastModified: r.updatedAt,
      changeFrequency: "weekly" as const,
      priority: r.isResearcher ? 0.9 : 0.7,
    })),
  ];
}
