import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { AiBusyError, AiUnavailableError, extractProfile } from "@/lib/ai";

export const runtime = "nodejs";
export const maxDuration = 60; // Gemini calls are capped at ~52s inside extractProfile

const MAX_BYTES = 8 * 1024 * 1024;
const DAILY_LIMIT = 15;

export async function POST(req: Request) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Please log in." }, { status: 401 });

  const profile = await prisma.profile.findUnique({ where: { userId } });
  if (!profile) return NextResponse.json({ error: "Profile not found." }, { status: 404 });

  const today = new Date().toISOString().slice(0, 10);
  const used = profile.extractDay === today ? profile.extractCount : 0;
  if (used >= DAILY_LIMIT) {
    return NextResponse.json({ error: "Daily AI limit reached. Edit your profile by hand or try tomorrow." }, { status: 429 });
  }

  const form = await req.formData();
  const file = form.get("resume");
  const notes = String(form.get("notes") ?? "");

  let pdf: Uint8Array | null = null;
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_BYTES) return NextResponse.json({ error: "PDF must be under 8 MB." }, { status: 413 });
    const bytes = new Uint8Array(await file.arrayBuffer());
    // Check the magic number rather than trusting the browser's MIME type.
    if (String.fromCharCode(...bytes.slice(0, 5)) !== "%PDF-") {
      return NextResponse.json({ error: "That file isn't a PDF." }, { status: 415 });
    }
    pdf = bytes;
  }
  if (!pdf && !notes.trim()) {
    return NextResponse.json({ error: "Upload a resume PDF or describe your projects first." }, { status: 400 });
  }

  try {
    const draft = await extractProfile({ pdf, notes });
    await prisma.profile.update({
      where: { id: profile.id },
      data: { extractCount: used + 1, extractDay: today, aiGeneratedAt: new Date() },
    });
    // The PDF itself is never stored: only the draft goes back to the student to review.
    return NextResponse.json({ draft });
  } catch (err) {
    if (err instanceof AiUnavailableError) return NextResponse.json({ error: err.message }, { status: 503 });
    console.error("extract failed", err);
    return NextResponse.json(
      {
        error: err instanceof Error && err.message.startsWith("The AI") ? err.message : "AI extraction failed. Please try again.",
        // Provider error text (no secrets) to make failures diagnosable from the browser.
        detail: err instanceof AiBusyError ? err.detail.slice(0, 600) : err instanceof Error ? err.message.slice(0, 400) : String(err).slice(0, 400),
      },
      { status: 502 },
    );
  }
}
