"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { buildSearchText } from "@/lib/profile";

export async function setResearcher(profileId: string, isResearcher: boolean, program: string) {
  const me = await getCurrentUser();
  if (!me?.isAdmin) throw new Error("Forbidden");
  const p = await prisma.profile.update({
    where: { id: profileId },
    data: { isResearcher, researchProgram: isResearcher ? program.trim().slice(0, 120) : "" },
  });
  await prisma.profile.update({ where: { id: p.id }, data: { searchText: buildSearchText(p) } });
  revalidateTag("directory");
  revalidatePath("/");
  revalidatePath(`/students/${p.slug}`);
  revalidatePath("/admin");
  revalidatePath("/llms.txt");
}
