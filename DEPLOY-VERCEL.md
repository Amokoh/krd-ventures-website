# Deploying to Vercel

This is the full path from this folder to a live site with a working dashboard.
Budget about 45–60 minutes the first time.

## 0. Decide whose accounts these are

Create everything below under **KRD Ventures' own accounts** (or accounts KRD controls),
not a personal one. The site, database and customer data belong to KRD, and they need to be
able to keep running it if the developer changes.

| Service | What it does | Cost |
|---|---|---|
| GitHub | Stores the code; Vercel deploys from it | Free |
| Vercel | Hosts the site | **Pro plan required — see below** |
| Neon (via Vercel) | The Postgres database (shipments, inquiries) | Free tier is enough to start |
| Resend | Sends the quote/contact emails | Free tier is enough to start |
| Zoho CRM | Optional — leads sync | Whatever KRD already has |

**Vercel's free "Hobby" plan is for non-commercial personal use only.** Vercel's own fair-use
policy says all commercial use needs a Pro or Enterprise plan, and a business website counts.
So the KRD site should run on a **Vercel Pro** team. Check vercel.com/pricing for the current price.

## 1. Put the code on GitHub

1. Create a new **private** repository on GitHub (e.g. `krd-ventures-website`). Don't add a README.
2. In this project folder:

```bash
git init
git add .
git commit -m "KRD Ventures website"
git branch -M main
git remote add origin https://github.com/YOUR-ORG/krd-ventures-website.git
git push -u origin main
```

`.env.local` and `node_modules` are already git-ignored, so no secrets or bulk get uploaded.
(GitHub Desktop works just as well if you prefer a visual tool.)

## 2. Create the Vercel project

1. In Vercel: **Add New → Project**, pick the GitHub repo, and keep the detected **Next.js**
   framework preset. Don't change build/output settings — the build command in `package.json`
   already runs the database migration before `next build`.
2. **Don't click Deploy yet.** Set up the database and variables first (steps 3–4).

## 3. Add the database

1. In the new project, open the **Storage** tab → **Create Database** → choose **Neon (Postgres)**.
2. Create it and **connect it to this project** for all environments (Production, Preview, Development).
3. This adds `DATABASE_URL` (and usually `DATABASE_URL_UNPOOLED`) to the project's environment
   variables automatically. The app also accepts `POSTGRES_URL` if your setup names it that way.

Tables are created automatically: every deploy runs `scripts/migrate.mjs` first, using the
files in `drizzle/`. If a migration fails, the deploy fails — it never ships code that doesn't
match the database.

## 4. Set the environment variables

Project → **Settings → Environment Variables**. Add these for **Production** (and Preview if you want previews to work):

| Variable | Value |
|---|---|
| `SESSION_SECRET` | 32+ random characters. Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ADMIN_EMAIL` | The email staff sign in with |
| `ADMIN_PASSWORD_HASH` | Run `npm run hash-password`, type a strong password (10+ characters), paste the `scrypt:...` line it prints. **The password itself is never stored anywhere.** |
| `RESEND_API_KEY` | From resend.com → API Keys |
| `RESEND_FROM_EMAIL` | Once KRD's domain is verified in Resend, e.g. `KRD Ventures <noreply@krdventures.co.ke>` |
| `SITE_URL` | The site's real address, e.g. `https://www.krdventures.co.ke`. Leave unset until the domain is connected. |
| `ALLOW_INDEXING` | **Leave unset until launch.** While unset, the site tells Google and other search engines to stay away — so staging and preview deployments never get indexed. Set to `true` at launch (see step 7). |
| `QUOTE_REQUEST_TO_EMAIL`, `CONTACT_TO_EMAIL` | Optional — where notifications go (defaults to the address in `data/site.ts`) |
| `ZOHO_CLIENT_ID`, `ZOHO_CLIENT_SECRET`, `ZOHO_REFRESH_TOKEN`, `ZOHO_ACCOUNTS_DOMAIN` | Optional — see `ZOHO-CRM-SETUP.md` |

Don't set `TRACKING_PROVIDER` — with a database connected, tracking automatically reads real
shipments from it.

## 5. Choose a region (do this before the first deploy)

Vercel's default function region is in the US, which adds latency for visitors in Kenya and
for every database query. In **Settings → Functions**, pick a region as close to Nairobi as
Vercel offers (Europe is typically closest — e.g. Frankfurt or London), and make sure the
Neon database is created in a region next to it. Having the site and database in the same
region matters more than which one it is.

## 6. Deploy

Click **Deploy**. When it finishes:

1. Open the site and click through the pages.
2. Go to `/admin`, sign in with `ADMIN_EMAIL` and your password.
3. **Smoke test, in this order:**
   - Create a test shipment → copy its tracking number.
   - Open `/track` in a private window, enter the number → you should see your update.
   - Post a second update → refresh the tracking page → it appears.
   - Submit the Request a Quote form → check you got the email **and** the inquiry appears under
     Inquiries (and in Zoho, if connected).
   - Submit **Request a shipment** → open it under Inquiries → **Create tracked shipment** →
     confirm the route is pre-filled, save, then track the new number from a phone.
   - Delete the test shipment.

## 7. Connect the real domain and launch

1. **Settings → Domains → Add**, and follow Vercel's DNS instructions at the registrar.
2. In Vercel environment variables (Production), set `SITE_URL` to the real address and
   `ALLOW_INDEXING` to `true`, then redeploy. **If you skip `ALLOW_INDEXING`, the live site will
   be invisible to Google** — it's off by default on purpose.
3. In Resend, verify the same domain so emails can go to anyone (until then, Resend only
   delivers to your own account's address), and set `RESEND_FROM_EMAIL`.
4. Check `https://your-domain/robots.txt` shows `Allow: /` and a Sitemap line, not `Disallow: /`.

## Before you launch publicly — checklist

These aren't visible on the staging site any more, so they're easy to forget:

- [ ] **Privacy Policy reviewed by a lawyer.** `/privacy` is plain-language copy that accurately
      describes what the site does (forms → email, database, optional Zoho; no tracking
      cookies), but it has not had a legal review. Government, healthcare and education
      clients may ask for specific wording. If analytics is ever added, update it.
- [ ] **KRD has approved all the copy** — it's a rewrite of their company profile.
- [ ] **KRD confirms it can actually deliver what `/shipping` describes** — international
      shipping by air, sea and road, with customs/documentation support. The page promises no
      countries, speeds or prices, but it does invite worldwide requests. Agree who answers
      shipment requests, how quickly, and how quotations are sent.
- [ ] **Dangerous-goods policy.** The form asks, and the dashboard flags "yes/not sure"
      requests. Decide what KRD does with them (many carriers restrict or refuse them).
- [ ] **Business hours** — set `businessHours` in `data/site.ts`. The Contact page hides the
      card until it's set.
- [ ] **Google Map** — set `mapEmbedUrl` in `data/site.ts` (Google Maps → Share → Embed a map →
      copy the `src` URL). The map is hidden until it's set.
- [ ] **Photos** — hero, About, product and industry images (`public/images/IMAGES-NEEDED.md`).
      Without them the hero is plain navy, the About photo is omitted, and cards show icons.
- [ ] **Delivery stage names** match how KRD describes a delivery (`lib/tracking-shared.ts`).
- [ ] **Admin password** is strong and not shared over chat/email; `SESSION_SECRET` is random.
- [ ] **Test the full flow on the live domain:** quote form → email + Inquiries + Zoho;
      create a shipment → track it from a phone.

## Day-to-day

- **Update the site:** commit and push to `main` → Vercel deploys. Pull requests get a preview URL.
- **Add a database column/table:** change `lib/db/schema.ts`, run `npm run db:generate`,
  commit the new file in `drizzle/`. It's applied on the next deploy.
- **Change the admin password:** run `npm run hash-password`, replace `ADMIN_PASSWORD_HASH`
  in Vercel, redeploy. (Changing `SESSION_SECRET` signs everyone out.)
- **Run it locally against the real database:** `vercel env pull .env.local` (needs the Vercel
  CLI) then `npm run dev`. Prefer a separate Neon branch/database for experiments so you never
  test against live shipments.

## Hardening worth doing

- **Rate-limit the login in Vercel:** Project → Firewall → add a rate-limit rule for
  `/admin/login`. The app already locks an IP out for 15 minutes after 8 failed sign-ins,
  but a platform rule stops floods before they reach the app.
- **One shared admin login.** Fine to start; once several staff use it, you'll want individual
  accounts so changes can be attributed. That's the first thing to build next.
- **Backups:** Neon keeps history for a period that depends on its plan — check the retention
  on KRD's plan, and decide whether that's enough for shipment records.
- **Quote attachments are emailed, not stored.** If KRD needs them kept, add file storage
  (e.g. Vercel Blob) — it's a deliberate gap, not an oversight.

## Troubleshooting

| Symptom | Cause |
|---|---|
| Login says "The dashboard isn't configured yet" | `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` or `SESSION_SECRET` missing in Vercel (secret must be 32+ chars). Redeploy after adding. |
| Login says "No database is connected yet" | `DATABASE_URL` isn't set for that environment. |
| Deploy fails at `[migrate]` | The database is unreachable from the build, or a migration is wrong — read the build log; nothing was deployed. |
| Tracking says "isn't available yet" | No database connected, or the database is down — check Vercel logs for "Tracking lookup failed". |
| Forms say "email delivery isn't configured" | `RESEND_API_KEY` missing — but if a database is connected, the inquiry was still saved. |
| Signed in but bounced back to login | `SESSION_SECRET` changed since you signed in, or the 8-hour session expired. |
