import Link from "next/link";
import { HeaderAuth } from "./HeaderAuth";

/** Static header so public pages stay cacheable (ISR); login state is filled in on the client. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-chalk/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="gradient-brand grid size-8 place-items-center rounded-lg text-sm font-bold text-white">B</span>
          <span className="hidden sm:inline">Buildemics</span>
          <span className="font-medium text-ink/50">Directory</span>
        </Link>
        <HeaderAuth />
      </div>
    </header>
  );
}
