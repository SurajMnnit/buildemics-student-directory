import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">This profile isn&apos;t public</h1>
      <p className="mt-2 text-ink/60">The student may have turned off directory consent, or the link is wrong.</p>
      <Link href="/" className="btn-primary mt-6">Browse the directory</Link>
    </div>
  );
}
