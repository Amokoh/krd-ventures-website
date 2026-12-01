import { z } from "zod";

/**
 * Types and validation shared between server and client code for delivery
 * tracking. Keep this file free of server-only imports (database, fs, etc.) —
 * client components import it.
 */

export const SHIPMENT_STATUSES = [
  "processing",
  "in_transit",
  "out_for_delivery",
  "delivered",
  "delayed",
] as const;

export type ShipmentStatus = (typeof SHIPMENT_STATUSES)[number];

export const STATUS_LABELS: Record<ShipmentStatus, string> = {
  processing: "Processing",
  in_transit: "In transit",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  delayed: "Delayed",
};

export type TrackingEvent = {
  /** ISO 8601 timestamp. */
  timestamp: string;
  status: ShipmentStatus;
  location?: string;
  description: string;
};

export type Shipment = {
  trackingNumber: string;
  status: ShipmentStatus;
  origin?: string;
  destination?: string;
  /** ISO 8601 date/time, if known. */
  estimatedDelivery?: string;
  /** Newest first. Customer-safe only: no names, phone numbers or street addresses. */
  events: TrackingEvent[];
};

export type TrackingLookup =
  | { kind: "found"; shipment: Shipment; isDemo: boolean }
  | { kind: "not_found" }
  | { kind: "unavailable" };

/** Normalised: trimmed + uppercased. Letters, digits and hyphens only. */
export const trackingNumberSchema = z
  .string()
  .trim()
  .min(6, "Tracking numbers are at least 6 characters.")
  .max(32, "That tracking number is too long.")
  .regex(/^[A-Za-z0-9-]+$/, "Use only letters, numbers and hyphens.")
  .transform((value) => value.toUpperCase());
