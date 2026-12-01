import { z } from "zod";
import { SHIPMENT_STATUSES, trackingNumberSchema } from "@/lib/tracking-shared";

/**
 * Validation + parsing for dashboard forms. Every field arrives from FormData
 * as a string ("" when empty), so these schemas normalise "" to null and turn
 * date strings into real Dates.
 *
 * Times are entered and shown in East Africa Time (UTC+3, no daylight saving).
 */
const EAT_OFFSET = "+03:00";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters.`)
    .transform((v) => (v === "" ? null : v));

const requiredText = (label: string, max: number) =>
  z.string().trim().min(1, `${label} is required.`).max(max, `Keep this under ${max} characters.`);

const status = z.enum(SHIPMENT_STATUSES, { message: "Choose a status." });

/** <input type="date"> → end of that day, EAT. Empty → null. */
const optionalDate = z
  .string()
  .trim()
  .refine((v) => v === "" || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00${EAT_OFFSET}`))), {
    message: "Enter a valid date.",
  })
  .transform((v) => (v === "" ? null : new Date(`${v}T17:00:00${EAT_OFFSET}`)));

/**
 * <input type="datetime-local"> → Date in EAT. Empty → now.
 * Updates can't be dated in the future: a shipment's status follows its newest
 * event, so a mistyped future date would hijack the status until that time.
 */
const FUTURE_TOLERANCE_MS = 5 * 60 * 1000;
const dateTimeOrNow = z
  .string()
  .trim()
  .refine((v) => v === "" || (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}:00${EAT_OFFSET}`))), {
    message: "Enter a valid date and time.",
  })
  .transform((v) => (v === "" ? new Date() : new Date(`${v}:00${EAT_OFFSET}`)))
  .refine((d) => d.getTime() <= Date.now() + FUTURE_TOLERANCE_MS, {
    message: "Updates can't be dated in the future.",
  });

/** Blank → null (auto-generate). Otherwise validated with the public tracking-number rules. */
const optionalTrackingNumber = z.string().transform((raw, ctx) => {
  const value = raw.trim();
  if (value === "") return null;
  const result = trackingNumberSchema.safeParse(value);
  if (!result.success) {
    ctx.addIssue({ code: "custom", message: result.error.issues[0]?.message ?? "Invalid tracking number." });
    return z.NEVER;
  }
  return result.data;
});

const detailFields = {
  origin: optionalText(120),
  destination: optionalText(120),
  estimatedDate: optionalDate,
  customerName: optionalText(120),
  reference: optionalText(120),
  notes: optionalText(2000),
};

export const createShipmentSchema = z.object({
  trackingNumber: optionalTrackingNumber,
  status,
  ...detailFields,
  eventDescription: optionalText(500),
  eventLocation: optionalText(120),
  eventTime: dateTimeOrNow,
});

export const updateShipmentSchema = z.object(detailFields);

export const addEventSchema = z.object({
  status,
  location: optionalText(120),
  description: requiredText("A description", 500),
  occurredAt: dateTimeOrNow,
});

export const inquiryStatusSchema = z.enum(["new", "contacted", "closed"]);

/** FormData → plain object of strings, so schemas see "" instead of null for blank fields. */
export function formToObject(formData: FormData, keys: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of keys) {
    const value = formData.get(key);
    out[key] = typeof value === "string" ? value : "";
  }
  return out;
}
