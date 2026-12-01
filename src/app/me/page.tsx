import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { draftFromProfile } from "@/lib/profile";
import { aiEnabled } from "@/lib/ai";
import { siteUrl } from "@/lib/site";
import { ProfileEditor } from "./ProfileEditor";

export const metadata = { title: "My profile", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function MePage() {
  const userId = await getUserId();
  if (!userId) redirect("/login?next=/me");
  const profile = await prisma.profile.findUnique({ where: { userId } });
  if (!profile) redirect("/login");

  return (
    <ProfileEditor
      initial={draftFromProfile(profile)}
      initialPrivacy={{
        showSchool: profile.showSchool,
        showGrade: profile.showGrade,
        showEmail: profile.showEmail,
        showLinks: profile.showLinks,
      }}
      status={{
        slug: profile.slug,
        consent: profile.consent,
        published: profile.published,
        everPublished: Boolean(profile.publishedAt),
        isResearcher: profile.isResearcher,
      }}
      aiReady={aiEnabled()}
      publicUrl={siteUrl(`/students/${profile.slug}`)}
    />
  );
}
