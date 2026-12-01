import { Resend } from "resend";

/**
 * Lazily creates a Resend client. Returns null if RESEND_API_KEY isn't set,
 * so callers can fail with a clear message instead of a cryptic SDK error.
 */
export function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

export const EMAIL_FROM = process.env.RESEND_FROM_EMAIL || "KRD Ventures Website <onboarding@resend.dev>";
