import "server-only";
import { isDatabaseConfigured } from "@/lib/db";
import { createInquiry, type NewInquiryInput } from "@/lib/db/queries";

/**
 * Saves a form submission so it shows up in the dashboard. Returns whether it
 * was stored; never throws, because the visitor's submission must not fail
 * just because the database had a hiccup (the email notification still goes out).
 */
export async function saveInquiry(input: NewInquiryInput): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  try {
    await createInquiry(input);
    return true;
  } catch (err) {
    console.error("Couldn't store inquiry:", err);
    return false;
  }
}
