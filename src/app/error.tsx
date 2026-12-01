"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-ink/60">This was a hiccup on our side. Please try again.</p>
      <div className="mt-6 flex justify-center gap-3">
        <button className="btn-primary" onClick={reset}>Try again</button>
        <Link href="/" className="btn-ghost">Back to directory</Link>
      </div>
    </div>
  );
}
