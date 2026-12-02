# KRD Ventures — Website

A Next.js (App Router) + TypeScript build of the KRD Ventures corporate website, matching the
live prototype. Content is sourced from the KRD Ventures company profile — nothing here is
fabricated (no invented stats, clients, certifications, or business hours).

## Stack

- **Next.js 16** (App Router, TypeScript, Turbopack)
- **Tailwind CSS v4** (CSS-first theme in `app/globals.css`)
- **shadcn/ui-style components** — hand-written in `components/ui/` (Button, Input, Textarea,
  Label, Select) using the same pattern as the shadcn CLI, built on Radix primitives +
  class-variance-authority
- **Framer Motion** for scroll reveals, the mobile menu, and the animated hero graphic
- **React Hook Form + Zod** for the Request a Quote and Contact forms
- **Postgres + Drizzle ORM** and **Server Actions** for the admin dashboard and delivery tracking

## Getting started

**Easiest option:** double-click `setup-mac.command` (Mac) or `setup-windows.bat` (Windows) in
this folder. It checks for Node.js, installs dependencies, and opens the site in your browser
automatically. If Node.js isn't installed yet, it'll open the download page for you — install
Node, then double-click the script again.

**Manual option**, if you'd rather use the terminal yourself:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> The site runs and previews fine without any setup. To make the Quote/Contact forms actually
> send email, copy `.env.example` to `.env.local` and add a Resend API key — see "Things to
> finish before launch" below.

```bash
npm run build   # production build
npm run start   # run the production build
npm run lint    # ESLint
```

> **Note:** the build fetches Manrope and Inter from Google Fonts via `next/font/google`, so it
> needs normal internet access (any local machine, CI runner, or host like Vercel/Netlify works
> fine — this only fails in fully offline/sandboxed environments).

## Project structure

```
app/
  layout.tsx            Root layout — fonts, metadata, Navbar/Footer
  page.tsx               Home
  about/                 About (vision, mission, core values)
  solutions/              Solutions (Logistics, Import & Export, Distribution, Procurement & Supplies)
  products/               Product portfolio grid
  products/[slug]/        Dynamic product category detail pages (10 categories)
  why-krd/                Why partner with KRD
  industries/              Who we serve
  contact/                Contact info + contact form
  request-quote/           Request a Quote form
  sitemap.ts / robots.ts   SEO

components/
  ui/                     Hand-written shadcn-style primitives
  Navbar.tsx, Footer.tsx, Hero-related pieces, cards, forms...

data/
  products.ts, solutions.ts, values.ts, industries.ts, site.ts
  — all site content lives here; add/remove a product category by editing products.ts only

lib/
  utils.ts                cn() class helper
  validations.ts           Zod schemas + the Request a Quote category list
```

## Things to finish before launch

1. **Add a Resend API key.** The Quote and Contact forms are fully wired to real API routes
   (`app/api/quote-request`, `app/api/contact`) that send actual email via
   [Resend](https://resend.com) — copy `.env.example` to `.env.local` and fill in
   `RESEND_API_KEY` (free tier, no card required). Without it, the forms show a clear "email
   isn't configured yet" error instead of silently failing.
2. **Connect Zoho CRM (optional).** Both forms also sync new submissions into Zoho CRM as
   Leads, alongside the email — see `ZOHO-CRM-SETUP.md` for the one-time steps to generate
   `ZOHO_CLIENT_ID`, `ZOHO_CLIENT_SECRET`, and `ZOHO_REFRESH_TOKEN`. Leave these blank to skip
   CRM sync entirely; the forms work fine either way.
3. **Business hours & map.** KRD hasn't supplied these, so the Contact page simply hides both.
   Set `businessHours` and `mapEmbedUrl` in `data/site.ts` and they appear.
4. **Real domain + search visibility.** Set the `SITE_URL` environment variable to the real
   address, and `ALLOW_INDEXING=true` to let search engines in. Until `ALLOW_INDEXING` is set,
   the site tells every crawler to stay away (so staging never gets indexed).
5. **Verify a sending domain in Resend** once you're ready for real launch — without it, email
   only delivers to the address on the Resend account, using their shared
   `onboarding@resend.dev` address. Fine for testing, not for production.
6. **Company profile PDF** — the real PDF is already in `public/KRD-Ventures-Company-Profile.pdf`
   and wired to the "Download company profile" buttons (About page and footer).
7. **Real photography.** The hero, About page, all 10 product category cards, and the 5
   industry cards are all wired to look for real photos and will use them automatically the
   moment they're added — see `public/images/IMAGES-NEEDED.md` for exact file names and specs.
   Nothing breaks if a photo is missing; that card just keeps showing its icon instead.
8. **Privacy Policy legal review.** `app/(site)/privacy/page.tsx` is accurate, plain-language
   copy describing what the site actually collects — but it has not been reviewed by a lawyer.
   There is no on-page "draft" notice, so treat this as a launch blocker (it's on the
   checklist in `DEPLOY-VERCEL.md`).

## Admin dashboard (`/admin`)

To try it on your own computer, follow **`LOCAL-DASHBOARD.md`**.


Staff sign in at `/admin` to run day-to-day operations:

- **Overview** — shipments in progress, delayed, delivered (30 days), new inquiries.
- **Shipments** — create shipments (tracking numbers are generated automatically), post status
  updates, edit details, search and filter. A shipment's status always follows its newest
  update, and updates can't be dated in the future.
- **Inquiries** — every quote request, shipment request and contact message is stored here (in
  addition to the email and the Zoho lead), with New / Contacted / Closed tracking. A shipment
  request has a **Create tracked shipment** button that pre-fills the route and customer, links
  the two records, and moves the request to Contacted.

Built with a Postgres database (Drizzle ORM), Server Actions, and signed-cookie sessions.
Credentials come from environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`,
`SESSION_SECRET`); generate the hash with `npm run hash-password`. Every page and action
re-checks the session, and failed sign-ins are throttled per IP. See `.env.example`.

## Shipping requests (`/shipping`, `/request-shipment`)

Customers can ask KRD to move cargo internationally: `/shipping` explains the process (request →
quotation → arranged → tracked) and `/request-shipment` is the form (service: air / sea / road /
not sure; collect-from and deliver-to country + city; cargo, packages, weight, dimensions;
dangerous-goods declaration; preferred pickup date).

The flow end to end:

1. Customer submits the form → stored as a *Shipment request* in the dashboard, emailed to KRD,
   and sent to Zoho (if configured). Nothing is booked; it's a request for a quotation.
2. Staff review it (dangerous goods are flagged), reply with a quotation, and once it's accepted
   click **Create tracked shipment**. The tracking number is generated.
3. **Email tracking number** opens a pre-filled email with the number and tracking link.
4. Staff post status updates; the customer follows them at `/track`.

The page copy deliberately makes **no claims** about countries covered, transit times, prices or
carriers — only what KRD's company profile supports. KRD should confirm it matches what they
can actually deliver (see the launch checklist in `DEPLOY-VERCEL.md`). The country list is
`data/countries.ts`; the form's fields and rules are `lib/shipment-request.ts`.

All public forms include a hidden honeypot field that drops simple bot submissions. For
stronger protection add Vercel's Firewall/BotID.

## Delivery tracking

Customers enter a tracking number in the box under the homepage hero (or at `/track`) to see a
delivery's status, progress and history. Data comes from the same database the dashboard
writes to, so a status update posted by staff is visible to the customer immediately.

Only customer-safe fields are ever returned publicly — never names, references, notes or
addresses (see `findPublicShipment` in `lib/db/queries.ts`). Tracking numbers look like
`KRD-7H3K-QW2M` (~1 trillion combinations), so they can't be guessed.

Without a database: locally you get clearly-labelled sample shipments (`KRD-DEMO-0001`,
`KRD-DEMO-0002`) so the page can be previewed; in production the page says tracking isn't
available yet rather than ever showing sample data. Confirm the status stages in
`lib/tracking-shared.ts` match how KRD describes a delivery.

## Database

- Schema: `lib/db/schema.ts`. Migrations: `drizzle/` (generated — don't hand-edit).
- `npm run db:generate` after changing the schema; `npm run db:migrate` applies migrations.
  `npm run build` applies them automatically, so every deploy keeps the database current.

## Deploying

See **`DEPLOY-VERCEL.md`** — a step-by-step guide covering GitHub, Vercel, the Neon database,
every environment variable, region choice, the domain, and a post-deploy smoke test.
Note that Vercel's free Hobby plan is non-commercial only; a business site needs Pro.
