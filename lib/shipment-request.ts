import { z } from "zod";
import { COUNTRIES } from "@/data/countries";

/**
 * Shared (client + server) definition of the "Request a shipment" form:
 * the fields, validation rules, option labels, and the shape stored on an
 * inquiry. No server-only imports here.
 */

export const SERVICE_MODES = ["air", "sea", "road", "unsure"] as const;
export type ServiceMode = (typeof SERVICE_MODES)[number];
export const SERVICE_LABELS: Record<ServiceMode, string> = {
  air: "Air freight",
  sea: "Sea freight",
  road: "Road freight",
  unsure: "Not sure — advise me",
};

export const DANGEROUS_GOODS = ["no", "yes", "unsure"] as const;
export type DangerousGoods = (typeof DANGEROUS_GOODS)[number];
export const DANGEROUS_LABELS: Record<DangerousGoods, string> = {
  no: "No",
  yes: "Yes",
  unsure: "Not sure",
};

const countrySchema = z
  .string()
  .min(1, "Please select a country.")
  .refine((v) => (COUNTRIES as readonly string[]).includes(v), "Please select a country from the list.");

const text = (max: number) => z.string().trim().max(max, `Please keep this under ${max} characters.`);

/** Empty string (an untouched field) is fine; anything else must match. */
const optionalPattern = (re: RegExp, message: string) =>
  z
    .string()
    .trim()
    .refine((v) => v === "" || re.test(v), message)
    .optional();

const todayUtc = () => new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z").getTime();

export const shipmentRequestSchema = z.object({
  fullName: text(120).min(1, "Please enter your full name."),
  company: text(160).optional(),
  email: z.string().trim().min(1, "Please enter your email address.").email("Please enter a valid email address."),
  phone: z.string().trim().min(6, "Please enter a valid phone number.").max(40, "That phone number is too long."),

  service: z.enum(SERVICE_MODES, { message: "Please choose a service." }),

  originCountry: countrySchema,
  originCity: text(120).min(1, "Please enter the city or town to collect from."),
  destinationCountry: countrySchema,
  destinationCity: text(120).min(1, "Please enter the city or town to deliver to."),

  cargo: text(2000).min(1, "Please describe what you're shipping."),
  packages: optionalPattern(/^[1-9]\d{0,5}$/, "Enter a whole number, e.g. 12."),
  weightKg: optionalPattern(/^(?:0\.\d{1,2}|[1-9]\d{0,6}(?:\.\d{1,2})?)$/, "Enter the weight in kilograms, e.g. 250 or 12.5."),
  dimensions: text(200).optional(),
  dangerousGoods: z.enum(DANGEROUS_GOODS, { message: "Please tell us whether this includes dangerous goods." }),

  pickupDate: z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))), "Enter a valid date.")
    .refine(
      (v) => v === "" || Date.parse(v + "T00:00:00Z") >= todayUtc(),
      "The pickup date can't be in the past."
    )
    .optional(),
  additional: text(2000).optional(),

  /** Honeypot: hidden from people, tempting to bots. Anything in here means "drop it". */
  website: z.string().optional(),
});

export type ShipmentRequestValues = z.infer<typeof shipmentRequestSchema>;

/** What's stored (as JSON) on a shipment-request inquiry, alongside the common inquiry columns. */
export type ShipmentRequestDetails = {
  service: ServiceMode;
  origin: { country: string; city: string };
  destination: { country: string; city: string };
  packages?: string;
  weightKg?: string;
  dimensions?: string;
  dangerousGoods: DangerousGoods;
  pickupDate?: string;
};

const clean = (v: string | undefined) => (v && v.trim() !== "" ? v.trim() : undefined);

export function toShipmentDetails(v: ShipmentRequestValues): ShipmentRequestDetails {
  return {
    service: v.service,
    origin: { country: v.originCountry, city: v.originCity },
    destination: { country: v.destinationCountry, city: v.destinationCity },
    packages: clean(v.packages),
    weightKg: clean(v.weightKg),
    dimensions: clean(v.dimensions),
    dangerousGoods: v.dangerousGoods,
    pickupDate: clean(v.pickupDate),
  };
}

export const routeLabel = (d: Pick<ShipmentRequestDetails, "origin" | "destination">) =>
  `${d.origin.city}, ${d.origin.country} → ${d.destination.city}, ${d.destination.country}`;
