"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logout } from "@/app/(auth)/actions";

type U = { email: string; isAdmin: boolean } | null;

export function HeaderAuth() {
  const [user, setUser] = useState<U | undefined>(undefined);
  const pathname = usePathname();

  useEffect(() => {
    let alive = true;
    fetch("/api/session", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => alive && setUser(j.user))
      .catch(() => alive && setUser(null));
    return () => {
      alive = false;
    };
  }, [pathname]);

  if (user === undefined) return <nav className="h-9 w-40" aria-hidden />;

  return (
    <nav className="flex items-center gap-1 text-sm sm:gap-2">
      {user?.isAdmin && (
        <Link href="/admin" className="rounded-full px-3 py-2 font-medium text-ink/70 hover:text-spark">Admin</Link>
      )}
      {user ? (
        <>
          <Link href="/me" className="btn-primary !px-4 !py-2">My profile</Link>
          <form action={logout}>
            <button className="rounded-full px-3 py-2 font-medium text-ink/60 hover:text-spark">Log out</button>
          </form>
        </>
      ) : (
        <>
          <Link href="/login" className="rounded-full px-3 py-2 font-medium text-ink/70 hover:text-spark">Log in</Link>
          <Link href="/signup" className="btn-primary !px-4 !py-2">Create profile</Link>
        </>
      )}
    </nav>
  );
}
