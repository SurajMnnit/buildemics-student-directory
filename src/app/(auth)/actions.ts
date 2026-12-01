"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";
import { uniqueSlug } from "@/lib/slug";

export type AuthState = { error?: string } | undefined;

const Creds = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email."),
  password: z.string().min(8, "Use at least 8 characters."),
});

export async function signup(_: AuthState, form: FormData): Promise<AuthState> {
  const parsed = Creds.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const name = String(form.get("name") ?? "").trim().slice(0, 120);
  const { email, password } = parsed.data;

  if (await prisma.user.findUnique({ where: { email } })) {
    return { error: "An account with this email already exists. Log in instead." };
  }
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: await bcrypt.hash(password, 10),
      profile: {
        create: {
          slug: await uniqueSlug(name || email.split("@")[0]!),
          name,
          skills: [],
          subjects: [],
        },
      },
    },
  });
  await createSession(user.id);
  redirect("/me");
}

export async function login(_: AuthState, form: FormData): Promise<AuthState> {
  const parsed = Creds.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: "Wrong email or password." };
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return { error: "Wrong email or password." };
  }
  await createSession(user.id);
  const next = String(form.get("next") ?? "");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/me");
}

export async function logout() {
  await destroySession();
  redirect("/");
}
