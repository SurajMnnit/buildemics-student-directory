# Buildemics Student Directory

A public, searchable directory of Buildemics students. Students log in, opt in with a consent toggle, upload a resume PDF and/or describe their projects, and Gemini turns that into a structured, editable profile card. Published cards appear in a directory that anyone (and any AI search engine) can browse.

**Stack:** Next.js 15 (App Router, server-rendered) · Prisma · Postgres · Google Gemini API (free tier) · Tailwind CSS v4 · Vercel

**Test login:** `demo@buildemics.test` / `demo1234` (also an admin, so you can try the researcher flag at `/admin`).

## Flow

1. **Sign up / log in** (`/signup`, `/login`). Email + password, bcrypt-hashed, session in an HTTP-only signed JWT cookie.
2. **Consent** (`/me`). "Show my profile in the Buildemics public directory" is **off by default**. Turning it off later unpublishes and hides the profile immediately (page returns 404, it drops out of sitemap, llms.txt and the JSON API).
3. **Upload.** Resume PDF (checked by magic bytes, 8 MB max) and/or free-text project notes and links.
4. **AI builds the card.** The PDF goes to Gemini as native PDF input, so layout, columns and icons are understood visually. Hyperlinks embedded in the PDF are extracted separately (unpdf) and passed as hints, since they're invisible in the rendered text. Output is constrained by a JSON schema (structured outputs), then validated and clamped with Zod. The prompt forbids inventing facts and strips phone numbers. The PDF is never stored.
5. **Review and edit.** Every field is editable; the AI only fills fields, it never overwrites what the student typed with blanks. Live card preview.
6. **Publish.** Requires consent plus a name and headline. The slug follows the name until first publish, then stays stable so shared links keep working.
7. **Browse** (`/`). Search and filter by subject, skill and grade, without logging in.

## Privacy

- Nothing is public without consent **and** an explicit publish.
- Per-field controls: school, grade, links, contact email (email hidden by default).
- Hidden fields are removed server-side before rendering, JSON-LD, search indexing, llms.txt and the API, not just hidden with CSS.
- Search text is built only from public fields, so hidden data can't be found by searching.
- Students can delete their account and all data from `/me`.
- AI extraction is rate-limited per student per day.

## Featured students

Admins mark a profile as **Buildemics Researcher** (with the programme name) at `/admin`. Researchers get a badge, a tinted card, `memberOf`/`award` in their JSON-LD, a higher sitemap priority, and are always sorted first in the directory and llms.txt.

## Search

Keyword ranking over name, skills, subjects, headline, research and projects. On top of that, **smart search** asks Gemini to expand a natural-language query ("students who did climate research") into related terms (urban heat, satellite, environmental science…), cached in Postgres so each query is only expanded once. Falls back to keyword search if the AI is slow or unavailable. Cards show which terms matched.

## LLM indexing

- Server-rendered profile pages at clean URLs: `/students/<slug>`, statically cached (ISR) and revalidated whenever a student edits, publishes or withdraws consent.
- **schema.org JSON-LD**: `ProfilePage` → `Person` (name, description, `knowsAbout`, `affiliation`, `sameAs`, `memberOf`, `award`), with research as `ScholarlyArticle` and projects as `CreativeWork`, plus `BreadcrumbList`. The directory has `CollectionPage` + `ItemList`.
- `sitemap.xml` with `lastModified` per profile, `robots.txt` that allows AI crawlers on public pages and blocks private ones.
- `llms.txt` (index with researchers first) and `llms-full.txt` (every profile as Markdown in one file).
- **Markdown per profile** at `/students/<slug>.md`, advertised with `<link rel="alternate" type="text/markdown">`.
- **JSON API**: `/api/students` and `/api/students/<slug>` (CORS-open).
- Canonical URLs, Open Graph and Twitter cards, a generated **OG image per profile**, semantic HTML with microdata, `noindex` on search permutations and private pages.

## Local setup

```bash
cp .env.example .env    # fill in values
npm install
npx prisma migrate dev
npm run db:seed         # 10 sample students + demo account
npm run dev
```

## Deploy (Vercel)

1. Import the repo in Vercel and add a Postgres database. **Neon is recommended** (its pooled endpoint handles many serverless instances); Prisma Postgres also works. When Neon is connected (any prefix) it is preferred automatically. The app picks up `DATABASE_URL`, `POSTGRES_PRISMA_URL` or `POSTGRES_URL`, whichever the integration sets; `DIRECT_URL` is optional.
2. Set `AUTH_SECRET`, `GEMINI_API_KEY` (free from aistudio.google.com) and `NEXT_PUBLIC_SITE_URL`.
3. Deploy. The build runs `prisma migrate deploy`.
4. The build also seeds the 10 sample students and the demo account (idempotent upserts). Set `SKIP_SEED=1` to turn that off.

## Project layout

```
prisma/schema.prisma        User, Profile, SearchExpansion
prisma/seed.ts              sample data
src/lib/ai.ts               Gemini extraction + query expansion
src/lib/profile.ts          schemas, privacy projection, search text
src/lib/search.ts           ranking, facets
src/lib/public-data.ts      JSON-LD + Markdown renderers
src/app/me/                 profile editor + server actions
src/app/students/[slug]/    public profile page + OG image
src/app/llms.txt, sitemap.ts, robots.ts, api/students
```
