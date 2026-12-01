import "server-only";
import type { Shipment, TrackingLookup } from "@/lib/tracking-shared";
import { isDatabaseConfigured } from "@/lib/db";
import { findPublicShipment } from "@/lib/db/queries";

/**
 * Delivery tracking data layer.
 *
 * Real shipments live in Postgres and are managed from the /admin dashboard.
 * A DEMO provider with sample shipments exists only so the page can be previewed
 * before a database is connected; it's never used implicitly in production and
 * every result it produces is flagged `isDemo` so the UI labels it clearly.
 */

/* ------------------------------------------------------------------ */
/* Demo provider — SAMPLE DATA ONLY, not real KRD shipments.           */
/* ------------------------------------------------------------------ */

const DEMO_SHIPMENTS: Shipment[] = [
  {
    trackingNumber: "KRD-DEMO-0001",
    status: "in_transit",
    origin: "Demo origin",
    destination: "Demo destination",
    estimatedDelivery: "2026-11-05T17:00:00+03:00",
    events: [
      {
        timestamp: "2026-11-03T09:40:00+03:00",
        status: "in_transit",
        location: "Demo hub",
        description: "Shipment is on its way to the destination.",
      },
      {
        timestamp: "2026-11-02T15:10:00+03:00",
        status: "processing",
        location: "Demo warehouse",
        description: "Order packed and handed to logistics.",
      },
      {
        timestamp: "2026-11-01T11:00:00+03:00",
        status: "processing",
        description: "Order received and confirmed.",
      },
    ],
  },
  {
    trackingNumber: "KRD-DEMO-0002",
    status: "delivered",
    origin: "Demo origin",
    destination: "Demo destination",
    events: [
      {
        timestamp: "2026-10-28T14:25:00+03:00",
        status: "delivered",
        location: "Demo destination",
        description: "Delivered and signed for.",
      },
      {
        timestamp: "2026-10-28T08:05:00+03:00",
        status: "out_for_delivery",
        location: "Demo destination",
        description: "Out for delivery.",
      },
      {
        timestamp: "2026-10-27T10:30:00+03:00",
        status: "in_transit",
        location: "Demo hub",
        description: "Shipment is on its way to the destination.",
      },
      {
        timestamp: "2026-10-26T09:00:00+03:00",
        status: "processing",
        description: "Order received and confirmed.",
      },
    ],
  },
];

async function lookupDemo(trackingNumber: string): Promise<TrackingLookup> {
  const shipment = DEMO_SHIPMENTS.find((s) => s.trackingNumber === trackingNumber);
  return shipment ? { kind: "found", shipment, isDemo: true } : { kind: "not_found" };
}

/* ------------------------------------------------------------------ */

type Provider = "database" | "demo" | null;

/**
 * Which data source answers tracking lookups:
 *  - TRACKING_PROVIDER=database|demo forces one explicitly.
 *  - Otherwise: the database whenever one is configured (this is what the
 *    dashboard writes to), else sample demo data in local development only.
 *  - In production with neither, tracking reports "not available yet" rather
 *    than ever showing sample data to real customers.
 */
function activeProvider(): Provider {
  const configured = process.env.TRACKING_PROVIDER;
  if (configured === "database") return "database";
  if (configured === "demo") return "demo";
  if (isDatabaseConfigured()) return "database";
  if (process.env.NODE_ENV !== "production") return "demo";
  return null;
}

async function lookupDatabase(trackingNumber: string): Promise<TrackingLookup> {
  try {
    const shipment = await findPublicShipment(trackingNumber);
    return shipment ? { kind: "found", shipment, isDemo: false } : { kind: "not_found" };
  } catch (err) {
    console.error("Tracking lookup failed:", err);
    return { kind: "unavailable" };
  }
}

/** Look up a shipment by (already validated) tracking number. */
export async function getShipment(trackingNumber: string): Promise<TrackingLookup> {
  const provider = activeProvider();
  if (provider === "database") return lookupDatabase(trackingNumber);
  if (provider === "demo") return lookupDemo(trackingNumber);
  return { kind: "unavailable" };
}
