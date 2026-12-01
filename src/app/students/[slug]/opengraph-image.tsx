import { getPublicProfile } from "@/lib/public-data";
import { ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Buildemics student profile";
export const revalidate = 3600;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPublicProfile((await params).slug);
  if (!p) return ogImage({ title: "Buildemics Student Directory" });
  return ogImage({
    title: p.name,
    subtitle: p.headline,
    meta: [p.grade, p.school].filter(Boolean).join(" · "),
    chips: p.skills,
    badge: p.isResearcher,
  });
}
