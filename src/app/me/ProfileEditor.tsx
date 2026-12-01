"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import type { LinkItem, ProfileDraft, ProjectItem, ResearchItem } from "@/lib/profile";
import { ProfileCard } from "@/components/ProfileCard";
import { deleteAccount, saveProfile, setConsent, setPublished } from "./actions";

type Privacy = { showSchool: boolean; showGrade: boolean; showEmail: boolean; showLinks: boolean };
type Status = { slug: string; consent: boolean; published: boolean; everPublished: boolean; isResearcher: boolean };

export function ProfileEditor({
  initial,
  initialPrivacy,
  status: initialStatus,
  aiReady,
  publicUrl,
}: {
  initial: ProfileDraft;
  initialPrivacy: Privacy;
  status: Status;
  aiReady: boolean;
  publicUrl: string;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<ProfileDraft>(initial);
  const [privacy, setPrivacy] = useState<Privacy>(initialPrivacy);
  const [status, setStatus] = useState<Status>(initialStatus);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [pending, start] = useTransition();

  const update = <K extends keyof ProfileDraft>(k: K, v: ProfileDraft[K]) => {
    setDraft((d) => ({ ...d, [k]: v }));
    setDirty(true);
  };

  const flash = (kind: "ok" | "err", text: string) => {
    setMsg({ kind, text });
    setTimeout(() => setMsg(null), 4000);
  };

  async function save() {
    const res = await saveProfile(draft, privacy);
    if (!res.ok) {
      flash("err", res.error);
      return false;
    }
    setStatus((s) => ({ ...s, slug: res.slug }));
    setDirty(false);
    flash("ok", "Saved");
    router.refresh();
    return true;
  }

  const isPublic = status.consent && status.published;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Your profile</h1>
          <p className="text-sm text-ink/60">Upload a resume, let AI draft your card, edit it, then publish.</p>
        </div>
        <StatusPill isPublic={isPublic} consent={status.consent} published={status.published} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {/* Consent */}
          <section className="card p-5 sm:p-6">
            <h2 className="text-lg font-semibold">1. Directory consent</h2>
            <label className="mt-4 flex cursor-pointer items-start gap-4 rounded-xl bg-lavender p-4">
              <Switch
                checked={status.consent}
                disabled={pending}
                onChange={(v) =>
                  start(async () => {
                    await setConsent(v);
                    setStatus((s) => ({ ...s, consent: v, published: v ? s.published : false }));
                    flash("ok", v ? "Consent given" : "Consent withdrawn. Your profile is hidden.");
                    router.refresh();
                  })
                }
                label="Show my profile in the Buildemics public directory"
              />
              <span>
                <span className="block text-sm font-semibold">Show my profile in the Buildemics public directory</span>
                <span className="mt-0.5 block text-xs text-ink/60">
                  Off by default. When on and published, your card is visible to anyone and to AI search engines. Turn it off
                  any time and your page disappears immediately.
                </span>
              </span>
            </label>
          </section>

          {/* AI */}
          <AiImport
            aiReady={aiReady}
            onDraft={(d) => {
              setDraft((cur) => mergeDraft(cur, d));
              setDirty(true);
              flash("ok", "AI draft loaded. Review everything below, then save.");
            }}
            onError={(e) => flash("err", e)}
          />

          {/* Edit */}
          <section className="card p-5 sm:p-6">
            <h2 className="text-lg font-semibold">3. Review and edit</h2>
            <p className="text-sm text-ink/60">The AI can make mistakes. Everything here is yours to change.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" value={draft.name} onChange={(v) => update("name", v)} />
              <Field label="Location" value={draft.location} onChange={(v) => update("location", v)} placeholder="Bengaluru, India" />
              <Field label="School" value={draft.school} onChange={(v) => update("school", v)} />
              <Field label="Grade / year" value={draft.grade} onChange={(v) => update("grade", v)} placeholder="Grade 11" />
              <div className="sm:col-span-2">
                <Field label="Headline" value={draft.headline} onChange={(v) => update("headline", v)} maxLength={160}
                  placeholder="Grade 11 student researching low-cost air quality sensors" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">About</label>
                <textarea className="input min-h-24" value={draft.bio} maxLength={1500} onChange={(e) => update("bio", e.target.value)} />
              </div>
              <Field label="Contact email" value={draft.contactEmail} onChange={(v) => update("contactEmail", v)} placeholder="Hidden unless you allow it below" />
              <div />
              <div className="sm:col-span-2">
                <TagInput label="Skills" values={draft.skills} onChange={(v) => update("skills", v)} max={30} />
              </div>
              <div className="sm:col-span-2">
                <TagInput label="Subjects" values={draft.subjects} onChange={(v) => update("subjects", v)} max={12} />
              </div>
            </div>

            <ListEditor<ResearchItem>
              title="Research"
              items={draft.research}
              empty={{ title: "", summary: "", mentor: "", year: "", link: "" }}
              onChange={(v) => update("research", v)}
              render={(it, set) => (
                <>
                  <Field label="Title" value={it.title} onChange={(v) => set({ ...it, title: v })} />
                  <div className="grid gap-3 sm:grid-cols-3">
                    <Field label="Mentor" value={it.mentor} onChange={(v) => set({ ...it, mentor: v })} />
                    <Field label="Year" value={it.year} onChange={(v) => set({ ...it, year: v })} />
                    <Field label="Link" value={it.link} onChange={(v) => set({ ...it, link: v })} />
                  </div>
                  <TextArea label="Summary" value={it.summary} onChange={(v) => set({ ...it, summary: v })} />
                </>
              )}
            />
            <ListEditor<ProjectItem>
              title="Projects"
              items={draft.projects}
              empty={{ title: "", summary: "", tech: [], link: "" }}
              onChange={(v) => update("projects", v)}
              render={(it, set) => (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Title" value={it.title} onChange={(v) => set({ ...it, title: v })} />
                    <Field label="Link" value={it.link} onChange={(v) => set({ ...it, link: v })} />
                  </div>
                  <TextArea label="Summary" value={it.summary} onChange={(v) => set({ ...it, summary: v })} />
                  <TagInput label="Tech" values={it.tech} onChange={(v) => set({ ...it, tech: v })} max={20} />
                </>
              )}
            />
            <ListEditor<LinkItem>
              title="Links"
              items={draft.links}
              empty={{ label: "", url: "" }}
              onChange={(v) => update("links", v)}
              render={(it, set) => (
                <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
                  <Field label="Label" value={it.label} onChange={(v) => set({ ...it, label: v })} placeholder="GitHub" />
                  <Field label="URL" value={it.url} onChange={(v) => set({ ...it, url: v })} placeholder="https://" />
                </div>
              )}
            />
          </section>

          {/* Privacy */}
          <section className="card p-5 sm:p-6">
            <h2 className="text-lg font-semibold">4. Privacy</h2>
            <p className="text-sm text-ink/60">Choose which details appear on your public page and in AI search.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["showSchool", "Show school name"],
                  ["showGrade", "Show grade / year"],
                  ["showLinks", "Show links (GitHub, LinkedIn…)"],
                  ["showEmail", "Show contact email"],
                ] as const
              ).map(([k, label]) => (
                <label key={k} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-chalk px-4 py-3 text-sm">
                  {label}
                  <Switch
                    checked={privacy[k]}
                    label={label}
                    onChange={(v) => {
                      setPrivacy((p) => ({ ...p, [k]: v }));
                      setDirty(true);
                    }}
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-red-200 p-5 text-sm">
            <h2 className="font-semibold text-red-700">Delete account</h2>
            <p className="mt-1 text-ink/60">Removes your account and profile permanently.</p>
            <DeleteButton />
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="card p-5">
            <h2 className="text-sm font-semibold">5. Publish</h2>
            <div className="mt-3 flex flex-col gap-2">
              <button className="btn-ghost" disabled={pending || !dirty} onClick={() => start(async () => void (await save()))}>
                {dirty ? "Save changes" : "All changes saved"}
              </button>
              {status.published ? (
                <button className="btn-ghost" disabled={pending}
                  onClick={() => start(async () => {
                    await setPublished(false);
                    setStatus((s) => ({ ...s, published: false }));
                    flash("ok", "Unpublished");
                    router.refresh();
                  })}>
                  Unpublish
                </button>
              ) : (
                <button className="btn-primary" disabled={pending || !status.consent}
                  title={status.consent ? undefined : "Turn on directory consent first"}
                  onClick={() => start(async () => {
                    if (dirty && !(await save())) return;
                    const r = await setPublished(true);
                    if (!r.ok) return flash("err", r.error ?? "Could not publish");
                    setStatus((s) => ({ ...s, published: true, everPublished: true }));
                    flash("ok", "Published to the directory 🎉");
                    router.refresh();
                  })}>
                  {dirty ? "Save & publish" : "Publish"}
                </button>
              )}
              {!status.consent && <p className="text-xs text-ink/50">Publishing needs directory consent (step 1).</p>}
              {isPublic && (
                <a className="text-center text-sm font-semibold text-spark" href={`/students/${status.slug}`} target="_blank">
                  View public page ↗
                </a>
              )}
              <p className="break-all text-center text-[11px] text-ink/40">{publicUrl.replace(/[^/]+$/, status.slug)}</p>
            </div>
          </div>
          <div>
            <p className="label">Card preview</p>
            <ProfileCard
              href={false}
              p={{
                slug: status.slug,
                name: draft.name,
                headline: draft.headline,
                school: privacy.showSchool ? draft.school : null,
                grade: privacy.showGrade ? draft.grade : null,
                skills: draft.skills,
                subjects: draft.subjects,
                isResearcher: status.isResearcher,
                researchCount: draft.research.length,
                projectCount: draft.projects.length,
              }}
            />
          </div>
        </aside>
      </div>

      {msg && (
        <div role="status"
          className={`fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-xl px-4 py-3 text-sm font-medium shadow-lg sm:inset-x-auto sm:right-6 ${
            msg.kind === "ok" ? "bg-ink text-white" : "bg-red-600 text-white"
          }`}>
          {msg.text}
        </div>
      )}
    </div>
  );
}

/** AI fills empty fields and replaces lists; it never wipes something the student typed with an empty value. */
function mergeDraft(cur: ProfileDraft, ai: ProfileDraft): ProfileDraft {
  const pick = (a: string, b: string) => (b.trim() ? b : a);
  const list = <T,>(a: T[], b: T[]) => (b.length ? b : a);
  return {
    name: pick(cur.name, ai.name),
    headline: pick(cur.headline, ai.headline),
    bio: pick(cur.bio, ai.bio),
    school: pick(cur.school, ai.school),
    grade: pick(cur.grade, ai.grade),
    location: pick(cur.location, ai.location),
    contactEmail: pick(cur.contactEmail, ai.contactEmail),
    skills: list(cur.skills, ai.skills),
    subjects: list(cur.subjects, ai.subjects),
    research: list(cur.research, ai.research),
    projects: list(cur.projects, ai.projects),
    links: list(cur.links, ai.links),
  };
}

function AiImport({ aiReady, onDraft, onError }: { aiReady: boolean; onDraft: (d: ProfileDraft) => void; onError: (e: string) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function run() {
    setBusy(true);
    try {
      const fd = new FormData();
      if (file) fd.append("resume", file);
      fd.append("notes", notes);
      const res = await fetch("/api/extract", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({ error: "Unexpected server response" }));
      if (!res.ok) return onError(json.error ?? "Something went wrong");
      onDraft(json.draft);
    } catch {
      onError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card p-5 sm:p-6">
      <h2 className="text-lg font-semibold">2. Let AI build your card</h2>
      <p className="text-sm text-ink/60">
        Upload your resume and/or describe your projects. We read it once to draft your profile and don&apos;t store the file.
      </p>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const f = e.dataTransfer.files?.[0];
          if (f) setFile(f);
        }}
        onClick={() => inputRef.current?.click()}
        className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
          drag ? "border-spark bg-lavender" : "border-black/10 hover:border-spark/50"
        }`}
      >
        <svg viewBox="0 0 24 24" className="size-8 text-spark" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p className="mt-2 text-sm font-medium">{file ? file.name : "Drop your resume PDF here, or click to choose"}</p>
        <p className="text-xs text-ink/50">PDF, up to 8 MB</p>
        <input ref={inputRef} type="file" accept="application/pdf,.pdf" className="hidden"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </div>
      <label className="label mt-4" htmlFor="notes">Projects, links or anything else (optional)</label>
      <textarea id="notes" className="input min-h-24" value={notes} onChange={(e) => setNotes(e.target.value)}
        placeholder={"e.g. Built a soil-moisture sensor with Arduino for my school garden — github.com/me/soil\nResearch with Dr. Rao on microplastics in Bellandur lake (2025)"} />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button className="btn-primary" disabled={busy || !aiReady || (!file && !notes.trim())} onClick={run}>
          {busy ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Reading your work…
            </>
          ) : (
            "✨ Generate my profile"
          )}
        </button>
        {file && !busy && (
          <button className="text-sm text-ink/60 hover:text-spark" onClick={() => setFile(null)}>Remove file</button>
        )}
        {!aiReady && <span className="text-xs text-red-600">AI is not configured on this server.</span>}
      </div>
    </section>
  );
}

function Switch({ checked, onChange, disabled, label }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.preventDefault();
        onChange(!checked);
      }}
      className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${checked ? "bg-spark" : "bg-black/15"} disabled:opacity-50`}
    >
      <span className={`inline-block size-5 rounded-full bg-white shadow transition ${checked ? "translate-x-5.5" : "translate-x-0.5"}`} />
    </button>
  );
}

function StatusPill({ isPublic, consent, published }: { isPublic: boolean; consent: boolean; published: boolean }) {
  const [text, cls] = isPublic
    ? ["● Public in directory", "bg-emerald-50 text-emerald-700"]
    : !consent
      ? ["● Private (no consent)", "bg-black/5 text-ink/60"]
      : !published
        ? ["● Draft (not published)", "bg-amber-50 text-amber-700"]
        : ["● Hidden", "bg-black/5 text-ink/60"];
  return <span className={`self-start rounded-full px-3 py-1 text-xs font-semibold sm:self-auto ${cls}`}>{text}</span>;
}

function Field({ label, value, onChange, placeholder, maxLength }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; maxLength?: number }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input className="input" value={value} placeholder={placeholder} maxLength={maxLength ?? 300} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function TextArea({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="label">{label}</label>
      <textarea className="input min-h-20" value={value} maxLength={1200} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function TagInput({ label, values, onChange, max }: { label: string; values: string[]; onChange: (v: string[]) => void; max: number }) {
  const [text, setText] = useState("");
  const add = (raw: string) => {
    const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
    const next = [...values];
    for (const p of parts) if (!next.some((v) => v.toLowerCase() === p.toLowerCase()) && next.length < max) next.push(p.slice(0, 40));
    onChange(next);
    setText("");
  };
  return (
    <div>
      <label className="label">{label}</label>
      <div className="input flex flex-wrap items-center gap-1.5 !py-2">
        {values.map((v) => (
          <span key={v} className="chip gap-1">
            {v}
            <button type="button" aria-label={`Remove ${v}`} className="text-deep/50 hover:text-deep" onClick={() => onChange(values.filter((x) => x !== v))}>×</button>
          </span>
        ))}
        <input
          className="min-w-28 flex-1 bg-transparent py-1 text-sm outline-none"
          value={text}
          placeholder={values.length ? "" : "Type and press Enter"}
          onChange={(e) => (e.target.value.endsWith(",") ? add(e.target.value) : setText(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === "Enter") { e.preventDefault(); if (text.trim()) add(text); }
            if (e.key === "Backspace" && !text && values.length) onChange(values.slice(0, -1));
          }}
          onBlur={() => text.trim() && add(text)}
        />
      </div>
    </div>
  );
}

function ListEditor<T>({ title, items, empty, onChange, render }: {
  title: string;
  items: T[];
  empty: T;
  onChange: (v: T[]) => void;
  render: (item: T, set: (v: T) => void) => React.ReactNode;
}) {
  return (
    <div className="mt-6 border-t border-black/5 pt-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">{title} <span className="text-ink/40">({items.length})</span></h3>
        <button type="button" className="text-sm font-semibold text-spark" onClick={() => onChange([...items, empty])}>+ Add</button>
      </div>
      <div className="mt-3 space-y-3">
        {items.map((it, i) => (
          <div key={i} className="space-y-3 rounded-xl bg-chalk p-4">
            {render(it, (v) => onChange(items.map((x, j) => (j === i ? v : x))))}
            <div className="flex justify-end gap-3 text-xs">
              {i > 0 && (
                <button type="button" className="text-ink/50 hover:text-spark"
                  onClick={() => { const n = [...items]; [n[i - 1], n[i]] = [n[i]!, n[i - 1]!]; onChange(n); }}>Move up</button>
              )}
              <button type="button" className="text-red-600/80 hover:text-red-700" onClick={() => onChange(items.filter((_, j) => j !== i))}>Remove</button>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-ink/40">Nothing yet.</p>}
      </div>
    </div>
  );
}

function DeleteButton() {
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  return confirm ? (
    <div className="mt-3 flex gap-2">
      <button className="btn bg-red-600 text-white hover:bg-red-700" disabled={pending}
        onClick={() => start(async () => { await deleteAccount(); window.location.href = "/"; })}>
        Yes, delete everything
      </button>
      <button className="btn-ghost" onClick={() => setConfirm(false)}>Cancel</button>
    </div>
  ) : (
    <button className="mt-3 text-sm font-semibold text-red-600" onClick={() => setConfirm(true)}>Delete my account</button>
  );
}
