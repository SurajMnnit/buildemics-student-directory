import Link from "next/link";
import { initials } from "@/lib/profile";

export type CardData = {
  slug: string;
  name: string;
  headline: string;
  school: string | null;
  grade: string | null;
  skills: string[];
  subjects: string[];
  isResearcher: boolean;
  researchCount: number;
  projectCount: number;
};

export function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const cls = size === "lg" ? "size-20 text-2xl rounded-2xl" : "size-12 text-base rounded-xl";
  return (
    <span aria-hidden className={`gradient-brand grid shrink-0 place-items-center font-bold text-white ${cls}`}>
      {initials(name)}
    </span>
  );
}

export function ResearcherBadge({ program }: { program?: string }) {
  return (
    <span
      title={program || "Completed a Buildemics research programme"}
      className="inline-flex items-center gap-1 rounded-full bg-spark px-2.5 py-1 text-[11px] font-semibold text-white"
    >
      <svg viewBox="0 0 20 20" className="size-3.5" fill="currentColor" aria-hidden>
        <path d="M10 1.5l2.3 2 3-.4.9 2.9 2.6 1.6-1 2.8 1 2.8-2.6 1.6-.9 2.9-3-.4-2.3 2-2.3-2-3 .4-.9-2.9L1.2 13l1-2.8-1-2.8 2.6-1.6.9-2.9 3 .4 2.3-2zm3.2 6.1l-1.1-1.1-3 3-1.4-1.4-1.1 1.1 2.5 2.5 4.1-4.1z" />
      </svg>
      Buildemics Researcher
    </span>
  );
}

export function ProfileCard({ p, href = true, matched }: { p: CardData; href?: boolean; matched?: string[] }) {
  const body = (
    <article
      className={`card group relative flex h-full flex-col p-5 transition ${
        href ? "hover:-translate-y-0.5 hover:shadow-lg hover:ring-spark/30" : ""
      } ${p.isResearcher ? "ring-spark/25 bg-gradient-to-b from-lavender to-white" : ""}`}
    >
      <div className="flex items-start gap-3">
        <Avatar name={p.name} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold group-hover:text-spark">{p.name || "Your name"}</h3>
          <p className="truncate text-xs text-ink/55">
            {[p.grade, p.school].filter(Boolean).join(" · ") || " "}
          </p>
        </div>
      </div>
      {p.isResearcher && (
        <div className="mt-3">
          <ResearcherBadge />
        </div>
      )}
      <p className="mt-3 line-clamp-2 text-sm text-ink/80">{p.headline || "Your headline appears here."}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {p.skills.slice(0, 5).map((s) => (
          <span key={s} className="chip">{s}</span>
        ))}
        {p.skills.length > 5 && <span className="chip !bg-chalk !text-ink/60">+{p.skills.length - 5}</span>}
      </div>
      <div className="mt-auto flex items-center justify-between pt-4 text-xs text-ink/50">
        <span>
          {p.researchCount > 0 && <>{p.researchCount} research · </>}
          {p.projectCount} project{p.projectCount === 1 ? "" : "s"}
        </span>
        {matched && matched.length > 0 ? (
          <span className="truncate pl-2 text-spark">matches: {matched.slice(0, 3).join(", ")}</span>
        ) : (
          href && <span className="font-medium text-spark opacity-0 transition group-hover:opacity-100">View profile →</span>
        )}
      </div>
    </article>
  );
  return href ? (
    <Link href={`/students/${p.slug}`} className="block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-spark">
      {body}
    </Link>
  ) : (
    body
  );
}
