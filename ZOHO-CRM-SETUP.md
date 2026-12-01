# Connecting Zoho CRM (one-time setup)

This only needs to be done once. It generates three values that go into `.env.local`
(or your hosting platform's environment variables): `ZOHO_CLIENT_ID`, `ZOHO_CLIENT_SECRET`,
and `ZOHO_REFRESH_TOKEN`.

The forms work fine without any of this — CRM sync is optional. If these aren't set, quote
requests and contact messages still get emailed normally; they just won't also appear in Zoho.

## 1. Create a Self Client

1. Go to the [Zoho API Console](https://api-console.zoho.com/) and sign in with the Zoho
   account that owns your CRM.
2. Click **Add Client** → **Self Client**. (A "Self Client" is Zoho's option for
   server-to-server integrations that don't involve a user clicking through a login screen —
   exactly what this website needs.)
3. This gives you a **Client ID** and **Client Secret** — copy both. These become
   `ZOHO_CLIENT_ID` and `ZOHO_CLIENT_SECRET`.

## 2. Generate a grant token

1. Still within the Self Client, go to the **Generate Code** tab.
2. For **Scope**, enter:
   ```
   ZohoCRM.modules.leads.CREATE,ZohoCRM.modules.leads.READ
   ```
3. Pick a time duration (any option is fine — you just need enough time to complete step 3
   below, usually a few minutes).
4. Click **Create**, then copy the grant token/code it shows you.

## 3. Exchange the grant token for a refresh token

This is the one slightly technical step. The Zoho console sometimes shows a ready-made `curl`
command right after you generate the code — if it does, use that (it'll have the right values
already filled in). Otherwise, run this yourself, replacing the placeholders:

```bash
curl -X POST "https://accounts.zoho.com/oauth/v2/token" \
  -d "code=YOUR_GRANT_TOKEN" \
  -d "client_id=YOUR_CLIENT_ID" \
  -d "client_secret=YOUR_CLIENT_SECRET" \
  -d "grant_type=authorization_code"
```

(If you don't have a terminal handy, any tool that can make a POST request works too —
Postman, Insomnia, etc. Ask Claude to run it for you if you'd rather not do this step
yourself.)

The response is JSON. Copy the `refresh_token` value — that's `ZOHO_REFRESH_TOKEN`. It doesn't
expire under normal use, so this is a one-time step.

## 4. Add the values to your project

In `.env.local`:

```
ZOHO_CLIENT_ID=paste_here
ZOHO_CLIENT_SECRET=paste_here
ZOHO_REFRESH_TOKEN=paste_here
```

Restart the dev server (or redeploy) afterward — environment variable changes need a restart
to take effect.

## Is your Zoho account on a different data center?

If your Zoho account was created through a region-specific sign-up (Europe, India, Australia,
Japan, or China) rather than the global/US one, the accounts URL is different, and you'll need
to set `ZOHO_ACCOUNTS_DOMAIN` too:

| Region | ZOHO_ACCOUNTS_DOMAIN |
|---|---|
| Global / US (default) | *(leave blank)* |
| Europe | `https://accounts.zoho.eu` |
| India | `https://accounts.zoho.in` |
| Australia | `https://accounts.zoho.com.au` |
| Japan | `https://accounts.zoho.jp` |
| China | `https://accounts.zoho.com.cn` |

If you're not sure, check the URL you use to log into Zoho day-to-day — it'll tell you.

## A note on reliability

This integration is written so that CRM sync is a "nice to have" alongside the email
notification, not a replacement for it. If Zoho is briefly unavailable, a token needs
regenerating, or your Zoho org has a required field this integration doesn't know about, the
email still goes through — only the CRM sync for that one submission is skipped (and logged
on the server for troubleshooting). New leads should never silently vanish because of a CRM
hiccup.

One thing worth knowing: Zoho's default Leads module usually requires **Company** and **Last
Name**. Every field this integration sends should satisfy that out of the box — but if your
Zoho org has been customized with additional required fields, lead creation may fail until
`lib/zoho.ts` is updated to include them too.
