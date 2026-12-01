import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
    types: { "text/plain": [{ url: "/llms.txt", title: "llms.txt" }] },
  },
  openGraph: { type: "website", siteName: SITE_NAME, title: SITE_NAME, description: SITE_DESCRIPTION },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#5C1FD0" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-dvh font-sans antialiased">
        <SiteHeader />
        <main>{children}</main>
        <footer className="mt-20 border-t border-black/5 py-8 text-center text-xs text-ink/50">
          <p>
            Profiles appear only with each student&apos;s consent. ·{" "}
            <a className="hover:text-spark" href="/llms.txt">llms.txt</a> ·{" "}
            <a className="hover:text-spark" href="/sitemap.xml">Sitemap</a> ·{" "}
            <a className="hover:text-spark" href="/api/students">JSON API</a>
          </p>
        </footer>
      </body>
    </html>
  );
}
