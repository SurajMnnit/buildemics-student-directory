"use client";

import { useState } from "react";

export function ShareButton({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const enc = encodeURIComponent;

  async function share() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* user cancelled: fall through to menu */
      }
    }
    setOpen((o) => !o);
  }

  return (
    <div className="relative">
      <button className="btn bg-white/95 text-spark shadow-sm hover:bg-white" onClick={share} aria-expanded={open}>
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7M16 6l-4-4-4 4M12 2v13" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Share
      </button>
      {open && (
        <div className="card absolute right-0 z-20 mt-2 w-52 p-1.5 text-sm shadow-xl">
          <button className="block w-full rounded-lg px-3 py-2 text-left hover:bg-lavender"
            onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
            {copied ? "✓ Link copied" : "Copy link"}
          </button>
          <a className="block rounded-lg px-3 py-2 hover:bg-lavender" target="_blank" rel="noopener"
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`}>LinkedIn</a>
          <a className="block rounded-lg px-3 py-2 hover:bg-lavender" target="_blank" rel="noopener"
            href={`https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(title)}`}>X / Twitter</a>
          <a className="block rounded-lg px-3 py-2 hover:bg-lavender" target="_blank" rel="noopener"
            href={`https://wa.me/?text=${enc(`${title} ${url}`)}`}>WhatsApp</a>
        </div>
      )}
    </div>
  );
}
