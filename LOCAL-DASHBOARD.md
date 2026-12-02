# Testing the admin dashboard on your own computer

About 15 minutes. You need Node.js installed (the setup scripts already needed it). Nothing
here touches the live site or KRD's real data.

## 1. Get a free test database

The dashboard needs a Postgres database. The easiest is a free one from Neon:

1. Go to **neon.tech**, sign up, and create a project (name it e.g. `krd-local-test`).
2. Open the project's **Connect** panel and copy the **connection string**. It starts with
   `postgresql://`.

Use a separate throwaway database for testing. Don't point your local copy at the live one.

## 2. Create your `.env.local` file

In the project folder, copy `.env.example` and name the copy `.env.local`
(in VS Code: right-click `.env.example` → Copy, then Paste, then rename;
or in a terminal: `copy .env.example .env.local`).

Fill in these four lines:

```
DATABASE_URL=            paste the Neon connection string
ADMIN_EMAIL=             any email you'll type to sign in, e.g. you@example.com
ADMIN_PASSWORD_HASH=     see step 3
SESSION_SECRET=          see step 4
```

Leave the others blank. The quote and shipment forms still work without email set up: the
requests are saved to the dashboard.

## 3. Make your admin password hash

In a terminal opened in the project folder:

```
npm run hash-password
```

Type a password (10+ characters). Nothing shows as you type. It prints a line starting
`ADMIN_PASSWORD_HASH=scrypt:...`. Paste that whole value into `.env.local`.

If the prompt doesn't work in your terminal, pass the password directly:
`npm run hash-password -- "MyLongPassword123"`.

The password itself is never saved anywhere. Only this scrambled hash is.

## 4. Make a session secret

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Paste the long string it prints as `SESSION_SECRET`.

## 5. Create the tables

```
npm run db:migrate
```

You should see `[migrate] Database is up to date.` Run it once now, and again any time you
update the project. (If it says "No DATABASE_URL set", your `.env.local` isn't in the project
folder or the name is wrong. It must be exactly `.env.local`.)

## 6. Run it and sign in

```
npm run dev
```

Open **http://localhost:3000/admin** and sign in with your `ADMIN_EMAIL` and the password
from step 3.

## 7. What to try

1. **Shipments → New shipment.** Fill in a route, leave the tracking number blank, create it.
2. Open `http://localhost:3000/track`, enter the tracking number. You see what a customer sees.
3. Back in the dashboard, **post an update** (e.g. "In transit"). Refresh the tracking page.
4. Open `http://localhost:3000/request-shipment` in another tab and submit a request.
5. In the dashboard, **Inquiries**. Open the request and click **Create tracked shipment**.
   The route and customer are pre-filled. Save it, then click **Email tracking number**.

## If something goes wrong

| What you see | Fix |
|---|---|
| "The dashboard isn't configured yet" | `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` or `SESSION_SECRET` is missing in `.env.local`, or `SESSION_SECRET` is under 32 characters. Restart `npm run dev` after any change to `.env.local`. |
| "No database is connected yet" | `DATABASE_URL` is missing or `.env.local` is misnamed. |
| Error mentioning `relation ... does not exist` | You skipped step 5. Run `npm run db:migrate`. |
| "Incorrect email or password" | Check the email matches `ADMIN_EMAIL` exactly. If you changed the password, make a new hash. |
| "Too many failed attempts" | Wait 15 minutes, or clear the `login_attempts` table. |
| Migration fails with an SSL or `channel_binding` error | In your Neon connection string, delete `&channel_binding=require` (keep `sslmode=require`). |
| Signed in, then bounced back to login | The session lasts 8 hours; or `SESSION_SECRET` changed. Sign in again. |

`.env.local` holds your secrets and is already excluded from git. Never commit or share it.
