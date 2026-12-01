/**
 * Minimal Zoho CRM (V8 REST API) integration — no SDK, just fetch.
 *
 * Auth model: Zoho uses OAuth 2.0. For a server-to-server integration like this
 * one, you generate a long-lived refresh token once (see the setup guide in
 * ZOHO-CRM-SETUP.md), then this file exchanges it for a short-lived access
 * token on demand and uses that to call the CRM API.
 */

const ZOHO_ACCOUNTS_DOMAIN = process.env.ZOHO_ACCOUNTS_DOMAIN || "https://accounts.zoho.com";

type CachedToken = { accessToken: string; apiDomain: string; expiresAt: number };
let cachedToken: CachedToken | null = null;

async function getZohoAccessToken(): Promise<{ accessToken: string; apiDomain: string } | null> {
  const clientId = process.env.ZOHO_CLIENT_ID;
  const clientSecret = process.env.ZOHO_CLIENT_SECRET;
  const refreshToken = process.env.ZOHO_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }

  // Reuse a still-valid token if this serverless instance is warm — harmless
  // if it isn't, we just refresh again below.
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return { accessToken: cachedToken.accessToken, apiDomain: cachedToken.apiDomain };
  }

  const url = new URL(`${ZOHO_ACCOUNTS_DOMAIN}/oauth/v2/token`);
  url.searchParams.set("refresh_token", refreshToken);
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("client_secret", clientSecret);
  url.searchParams.set("grant_type", "refresh_token");

  try {
    const res = await fetch(url.toString(), { method: "POST" });
    const data = await res.json();

    if (!res.ok || !data.access_token) {
      console.error("Zoho token refresh failed:", data);
      return null;
    }

    cachedToken = {
      accessToken: data.access_token,
      apiDomain: data.api_domain || "https://www.zohoapis.com",
      expiresAt: Date.now() + (typeof data.expires_in === "number" ? data.expires_in * 1000 : 3600_000),
    };

    return { accessToken: cachedToken.accessToken, apiDomain: cachedToken.apiDomain };
  } catch (err) {
    console.error("Zoho token refresh error:", err);
    return null;
  }
}

/** Splits a single "full name" input into Zoho's separate First_Name / Last_Name fields. */
export function splitName(fullName: string): { firstName: string; lastName: string } {
  const trimmed = fullName.trim();
  const spaceIndex = trimmed.indexOf(" ");
  if (spaceIndex === -1) {
    return { firstName: "", lastName: trimmed || "Website lead" };
  }
  return { firstName: trimmed.slice(0, spaceIndex), lastName: trimmed.slice(spaceIndex + 1) };
}

/**
 * Creates a Lead in Zoho CRM. Returns true/false rather than throwing — CRM
 * sync is treated as a "nice to have" alongside the email notification, so a
 * Zoho hiccup (expired token, org-specific required field, etc.) never blocks
 * or fails the visitor's form submission. Failures are logged server-side.
 */
export async function createZohoLead(fields: Record<string, string | undefined>): Promise<boolean> {
  const auth = await getZohoAccessToken();
  if (!auth) {
    // Not configured yet — this is expected until ZOHO_* env vars are set.
    return false;
  }

  const cleanFields = Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== undefined && value !== "")
  );

  try {
    const res = await fetch(`${auth.apiDomain}/crm/v8/Leads`, {
      method: "POST",
      headers: {
        Authorization: `Zoho-oauthtoken ${auth.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ data: [cleanFields] }),
    });

    const data = await res.json().catch(() => null);
    const recordResult = data?.data?.[0];

    if (!res.ok || recordResult?.status !== "success") {
      console.error("Zoho CRM lead creation failed:", JSON.stringify(data));
      return false;
    }

    return true;
  } catch (err) {
    console.error("Zoho CRM lead creation error:", err);
    return false;
  }
}
