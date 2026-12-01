import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar, ResearcherBadge } from "@/components/ProfileCard";
import { ShareButton } from "@/components/ShareButton";
import { getPublicProfile, personJsonLd } from "@/lib/public-data";
import { siteUrl } from "@/lib/site";

export const revalidate = 3600;
export const dynamicParams = true;
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPublicProfile((await params).slug);
  if (!p) return { title: "Profile not found", robots: { index: false } };
  const description =
    p.headline ||
    `${p.name}${p.school ? ` at ${p.school}` : ""}: skills in ${p.skills.slice(0, 4).join(", ")}.`;
  return {
    title: p.name,
    description,
    alternates: {
      canonical: `/students/${p.slug}`,
      types: { "text/markdown": `/students/${p.slug}.md`, "application/json": `/api/students/${p.slug}` },
    },
    openGraph: { type: "profile", title: `${p.name} · Buildemics`, description, url: `/students/${p.slug}` },
    twitter: { card: "summary_large_image", title: `${p.name} · Buildemics`, description },
    keywords: [...p.subjects, ...p.skills],
  };
}

export default async function StudentPage({ params }: Props) {
  const p = await getPublicProfile((await params).slug);
  if (!p) notFound();
  const url = siteUrl(`/students/${p.slug}`);

  return (
    <article className="mx-auto max-w-4xl px-4 py-8 sm:py-12" itemScope itemType="https://schema.org/Person">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd(p)).replace(/</g, "\\u003c") }} />
      <nav className="text-sm text-ink/50" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-spark">Directory</Link> <span aria-hidden>/</span> <span>{p.name}</span>
      </nav>

      <header className={`card mt-4 overflow-hidden ${p.isResearcher ? "ring-spark/25" : ""}`}>
        <div className="gradient-brand h-20 sm:h-28" />
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="rounded-2xl ring-4 ring-white w-fit"><Avatar name={p.name} size="lg" /></div>
            <div className="flex gap-2">
              <ShareButton url={url} title={`${p.name} · Buildemics Student Directory`} />
            </div>
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl" itemProp="name">{p.name}</h1>
          {p.headline && <p className="mt-1 text-ink/75 sm:text-lg" itemProp="description">{p.headline}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink/60">
            {p.isResearcher && <ResearcherBadge program={p.researchProgram} />}
            {p.grade && <span>🎓 {p.grade}</span>}
            {p.school && <span itemProp="affiliation">🏫 {p.school}</span>}
            {p.location && <span>📍 {p.location}</span>}
            {p.email && <a className="text-spark" href={`mailto:${p.email}`}>✉️ {p.email}</a>}
          </div>
          {p.isResearcher && p.researchProgram && (
            <p className="mt-3 rounded-xl bg-lavender px-3 py-2 text-sm text-deep">
              Completed the Buildemics research programme: <b>{p.researchProgram}</b>
            </p>
          )}
        </div>
      </header>

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_260px]">
        <div className="space-y-6">
          {p.bio && (
            <Section title="About">
              <p className="whitespace-pre-line text-ink/80">{p.bio}</p>
            </Section>
          )}
          {p.research.length > 0 && (
            <Section title="Research">
              <ul className="space-y-4">
                {p.research.map((r, i) => (
                  <li key={i} className="rounded-xl bg-lavender/60 p-4">
                    <h3 className="font-semibold">{r.link ? <a href={r.link} rel="noopener nofollow ugc" target="_blank" className="hover:text-spark">{r.title} ↗</a> : r.title}</h3>
                    {(r.mentor || r.year) && <p className="text-xs text-ink/55">{[r.mentor && `Mentor: ${r.mentor}`, r.year].filter(Boolean).join(" · ")}</p>}
                    {r.summary && <p className="mt-1.5 text-sm text-ink/80">{r.summary}</p>}
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {p.projects.length > 0 && (
            <Section title="Projects">
              <ul className="space-y-4">
                {p.projects.map((pr, i) => (
                  <li key={i} className="rounded-xl bg-chalk p-4">
                    <h3 className="font-semibold">{pr.link ? <a href={pr.link} rel="noopener nofollow ugc" target="_blank" className="hover:text-spark">{pr.title} ↗</a> : pr.title}</h3>
                    {pr.summary && <p className="mt-1.5 text-sm text-ink/80">{pr.summary}</p>}
                    {pr.tech.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">{pr.tech.map((t) => <span key={t} className="chip !bg-white">{t}</span>)}</div>
                    )}
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
        <aside className="space-y-6">
          {p.subjects.length > 0 && (
            <Section title="Subjects">
              <div className="flex flex-wrap gap-1.5">
                {p.subjects.map((s) => <Link key={s} href={`/?subject=${encodeURIComponent(s)}`} className="chip hover:bg-spark hover:text-white">{s}</Link>)}
              </div>
            </Section>
          )}
          {p.skills.length > 0 && (
            <Section title="Skills">
              <div className="flex flex-wrap gap-1.5">
                {p.skills.map((s) => <Link key={s} href={`/?skill=${encodeURIComponent(s)}`} className="chip hover:bg-spark hover:text-white" itemProp="knowsAbout">{s}</Link>)}
              </div>
            </Section>
          )}
          {p.links.length > 0 && (
            <Section title="Links">
              <ul className="space-y-1.5 text-sm">
                {p.links.map((l) => (
                  <li key={l.url}><a href={l.url} rel="noopener me nofollow ugc" target="_blank" className="font-medium text-spark hover:underline" itemProp="sameAs">{l.label} ↗</a></li>
                ))}
              </ul>
            </Section>
          )}
          <p className="text-xs text-ink/40">
            Updated <time dateTime={p.updatedAt.toISOString()}>{p.updatedAt.toISOString().slice(0, 10)}</time>. Published with the student&apos;s consent.{" "}
            <a className="hover:text-spark" href={`/students/${p.slug}.md`}>Markdown</a> ·{" "}
            <a className="hover:text-spark" href={`/api/students/${p.slug}`}>JSON</a>
          </p>
        </aside>
      </div>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink/50">{title}</h2>
      {children}
    </section>
  );
}
