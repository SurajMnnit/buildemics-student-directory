"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { PrivacySettings, ProfileDraft, buildSearchText } from "@/lib/profile";
import { uniqueSlug } from "@/lib/slug";

async function requireProfile() {
  const userId = await getUserId();
  if (!userId) throw new Error("Not logged in");
  const profile = await prisma.profile.findUnique({ where: { userId } });
  if (!profile) throw new Error("Profile not found");
  return profile;
}

async function refresh(slug: string, oldSlug?: string) {
  const p = await prisma.profile.findUnique({ where: { slug } });
  if (p) await prisma.profile.update({ where: { id: p.id }, data: { searchText: buildSearchText(p) } });
  revalidateTag("directory");
  revalidatePath("/");
  revalidatePath(`/students/${slug}`);
  if (oldSlug && oldSlug !== slug) revalidatePath(`/students/${oldSlug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/llms-full.txt");
}

export type SaveResult = { ok: true; slug: string; savedAt: string } | { ok: false; error: string };

export async function saveProfile(input: unknown, privacyInput: unknown): Promise<SaveResult> {
  const profile = await requireProfile();
  const draft = ProfileDraft.safeParse(input);
  if (!draft.success) return { ok: false, error: draft.error.issues[0]?.message ?? "Invalid profile" };
  const privacy = PrivacySettings.safeParse(privacyInput);
  if (!privacy.success) return { ok: false, error: "Invalid privacy settings" };

  // Slug follows the name until first publish, then stays stable so shared links keep working.
  const slug =
    !profile.publishedAt && draft.data.name && draft.data.name !== profile.name
      ? await uniqueSlug(draft.data.name, profile.id)
      : profile.slug;

  const updated = await prisma.profile.update({
    where: { id: profile.id },
    data: { ...draft.data, ...privacy.data, slug },
  });
  await refresh(updated.slug, profile.slug);
  return { ok: true, slug: updated.slug, savedAt: updated.updatedAt.toISOString() };
}

export async function setConsent(consent: boolean) {
  const profile = await requireProfile();
  await prisma.profile.update({
    where: { id: profile.id },
    data: consent
      ? { consent: true, consentAt: new Date() }
      : // Withdrawing consent hides the profile immediately and unpublishes it.
        { consent: false, consentAt: null, published: false },
  });
  await refresh(profile.slug);
  return { ok: true };
}

export async function setPublished(published: boolean): Promise<{ ok: boolean; error?: string }> {
  const profile = await requireProfile();
  if (published) {
    if (!profile.consent) return { ok: false, error: "Turn on directory consent first." };
    if (!profile.name.trim() || !profile.headline.trim())
      return { ok: false, error: "Add at least your name and a headline, then save." };
  }
  await prisma.profile.update({
    where: { id: profile.id },
    data: { published, publishedAt: published ? profile.publishedAt ?? new Date() : profile.publishedAt },
  });
  await refresh(profile.slug);
  return { ok: true };
}

export async function deleteAccount() {
  const userId = await getUserId();
  if (!userId) throw new Error("Not logged in");
  const p = await prisma.profile.findUnique({ where: { userId } });
  await prisma.user.delete({ where: { id: userId } });
  if (p) await refresh(p.slug);
  const { destroySession } = await import("@/lib/auth");
  await destroySession();
  return { ok: true };
}
