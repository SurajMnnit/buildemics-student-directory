import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { deleteUser, setResearcher } from "./actions";

export const metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const me = await getCurrentUser();
  if (!me?.isAdmin) notFound();
  const profiles = await prisma.profile.findMany({
    include: { user: { select: { email: true } } },
    orderBy: [{ isResearcher: "desc" }, { updatedAt: "desc" }],
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold">Admin · Buildemics Researchers</h1>
      <p className="mt-1 text-sm text-ink/60">
        Mark students who completed a Buildemics research programme. They get the badge and are listed first.
      </p>
      <div className="card mt-6 divide-y divide-black/5">
        {profiles.map((p) => (
          <form
            key={p.id}
            action={async (fd: FormData) => {
              "use server";
              await setResearcher(p.id, fd.get("isResearcher") === "on", String(fd.get("program") ?? ""));
            }}
            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {p.name || "(no name)"}{" "}
                {p.consent && p.published ? (
                  <Link href={`/students/${p.slug}`} className="text-xs font-medium text-spark">public ↗</Link>
                ) : (
                  <span className="text-xs font-medium text-ink/40">{p.consent ? "draft" : "no consent"}</span>
                )}
              </p>
              <p className="truncate text-xs text-ink/50">{p.user.email}</p>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isResearcher" defaultChecked={p.isResearcher} className="size-4 accent-[#5C1FD0]" />
              Researcher
            </label>
            <input name="program" defaultValue={p.researchProgram} placeholder="Programme, e.g. Summer Research 2026" className="input sm:!w-64" />
            <button className="btn-ghost">Save</button>
            {p.userId !== me.id && (
              <button
                formAction={async () => {
                  "use server";
                  await deleteUser(p.userId);
                }}
                className="text-xs font-semibold text-red-600 hover:text-red-700"
                aria-label={`Delete ${p.user.email}`}
              >
                Delete
              </button>
            )}
          </form>
        ))}
      </div>
    </div>
  );
}
