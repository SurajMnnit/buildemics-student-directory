import Link from "next/link";
import { ProfileCard } from "@/components/ProfileCard";
import { getFacets, searchDirectory } from "@/lib/search";
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/site";

type SP = { q?: string; skill?: string; subject?: string; grade?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const filtered = Boolean(sp.q || sp.skill || sp.subject || sp.grade);
  return {
    alternates: { canonical: "/" },
    // Keep search-result permutations out of the index; the canonical directory and profile pages are what matter.
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

const EXAMPLES = ["climate research", "machine learning", "biology lab work", "React", "robotics"];

export default async function DirectoryPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const filters = {
    q: sp.q?.slice(0, 200),
    skill: sp.skill,
    subject: sp.subject,
    grade: sp.grade,
  };
  let data: [Awaited<ReturnType<typeof searchDirectory>>, Awaited<ReturnType<typeof getFacets>>];
  try {
    data = await Promise.all([searchDirectory(filters), getFacets()]);
  } catch (e) {
    // TEMP diagnostics
    return <pre data-diag>{String(e instanceof Error ? `${e.name}: ${e.message}` : e).slice(0, 1500)}</pre>;
  }
  const [{ results, expansion, total }, facets] = data;
  const active = Boolean(filters.q || filters.skill || filters.subject || filters.grade);
  const researchers = results.filter((r) => r.profile.isResearcher).length;

  const itemList = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: siteUrl("/"),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: results.length,
      itemListElement: results.slice(0, 100).map((r, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: siteUrl(`/students/${r.profile.slug}`),
        name: r.profile.name,
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList).replace(/</g, "\\u003c") }} />
      <section className="relative overflow-hidden">
        <div className="gradient-brand pointer-events-none absolute -top-40 left-1/2 h-80 w-[900px] -translate-x-1/2 rounded-full opacity-15 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 pb-6 pt-10 sm:pt-16">
          <p className="chip">Buildemics · Student Directory</p>
          <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
            Meet students doing <span className="text-spark">real research</span>.
          </h1>
          <p className="mt-3 max-w-2xl text-ink/65 sm:text-lg">
            School students working with PhD mentors, and the projects, papers and skills they&apos;ve built.
          </p>

          <form action="/" method="get" className="mt-8" role="search">
            <div className="card flex items-center gap-2 p-2 shadow-lg shadow-spark/5">
              <svg viewBox="0 0 24 24" className="ml-2 size-5 shrink-0 text-ink/40" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                name="q"
                defaultValue={filters.q}
                aria-label="Search students"
                placeholder='Try "students who did climate research"'
                className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-ink/40"
              />
              <button className="btn-primary shrink-0">Search</button>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-4">
              <Select name="subject" value={filters.subject} options={facets.subjects} placeholder="All subjects" />
              <Select name="skill" value={filters.skill} options={facets.skills} placeholder="All skills" />
              <Select name="grade" value={filters.grade} options={facets.grades} placeholder="All grades" />
              <div className="flex gap-2">
                <button className="btn-ghost flex-1">Apply</button>
                {active && <Link href="/" className="btn-ghost">Clear</Link>}
              </div>
            </div>
          </form>
          {!active && (
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <span className="text-ink/50">Try:</span>
              {EXAMPLES.map((e) => (
                <Link key={e} href={`/?q=${encodeURIComponent(e)}`} className="rounded-full bg-white px-3 py-1 ring-1 ring-black/5 hover:text-spark hover:ring-spark/30">
                  {e}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 text-sm text-ink/60">
          <p>
            <b className="text-ink">{results.length}</b> {active ? `of ${total} ` : ""}student{results.length === 1 ? "" : "s"}
            {researchers > 0 && <> · <span className="text-spark">{researchers} Buildemics Researcher{researchers === 1 ? "" : "s"}</span> shown first</>}
          </p>
          {filters.q && expansion.length > 0 && (
            <p className="text-xs" title={expansion.join(", ")}>
              ✨ Smart search also matched: {expansion.slice(0, 5).join(", ")}…
            </p>
          )}
        </div>
        {results.length === 0 ? (
          <div className="card p-10 text-center">
            <p className="font-semibold">No students match that yet.</p>
            <p className="mt-1 text-sm text-ink/60">Try a broader term, or clear the filters.</p>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map(({ profile: p, matched }) => (
              <li key={p.slug}>
                <ProfileCard
                  matched={filters.q ? matched : undefined}
                  p={{
                    slug: p.slug,
                    name: p.name,
                    headline: p.headline,
                    school: p.school,
                    grade: p.grade,
                    skills: p.skills,
                    subjects: p.subjects,
                    isResearcher: p.isResearcher,
                    researchCount: p.research.length,
                    projectCount: p.projects.length,
                  }}
                />
              </li>
            ))}
          </ul>
        )}

        <div className="gradient-brand mt-14 flex flex-col items-start gap-4 rounded-3xl p-8 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">Are you a Buildemics student?</h2>
            <p className="text-white/80">Upload your resume and get a profile card in under a minute.</p>
          </div>
          <Link href="/signup" className="btn bg-white text-spark hover:bg-lavender">Create your profile</Link>
        </div>
      </section>
    </>
  );
}

function Select({ name, value, options, placeholder }: { name: string; value?: string; options: string[]; placeholder: string }) {
  return (
    <select name={name} defaultValue={value ?? ""} aria-label={placeholder} className="input appearance-none">
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  );
}
