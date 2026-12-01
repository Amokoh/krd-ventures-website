import "server-only";
import { randomInt } from "node:crypto";
import { and, count, desc, eq, gte, ilike, inArray, isNull, lt, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "./index";
import {
  inquiries,
  loginAttempts,
  shipmentEvents,
  shipments,
  type InquiryRow,
  type ShipmentEventRow,
  type ShipmentRow,
} from "./schema";
import type { Shipment, ShipmentStatus } from "@/lib/tracking-shared";
import type { ShipmentRequestDetails } from "@/lib/shipment-request";

export const PAGE_SIZE = 20;

type Db = ReturnType<typeof getDb>;
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (value: string) => UUID_RE.test(value);

/** Postgres unique-violation (23505), whether or not Drizzle wrapped the driver error. */
function isUniqueViolation(err: unknown): boolean {
  const e = err as { code?: string; cause?: { code?: string } };
  return e?.code === "23505" || e?.cause?.code === "23505";
}

export class DuplicateTrackingNumberError extends Error {
  constructor() {
    super("That tracking number is already in use.");
    this.name = "DuplicateTrackingNumberError";
  }
}

/* ------------------------------------------------------------------ */
/* Tracking numbers                                                    */
/* ------------------------------------------------------------------ */

// No 0/O/1/I so numbers survive being read out over the phone.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomBlock(length: number) {
  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}

/** e.g. KRD-7H3K-QW2M — 32^8 ≈ 1.1 trillion combinations, so numbers can't be guessed. */
export function generateTrackingNumber() {
  return `KRD-${randomBlock(4)}-${randomBlock(4)}`;
}

/* ------------------------------------------------------------------ */
/* Shipments                                                           */
/* ------------------------------------------------------------------ */

const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");

export async function listShipments(opts: { q?: string; status?: ShipmentStatus; page?: number }) {
  const db = getDb();
  const page = Math.max(1, opts.page ?? 1);

  const conditions: SQL[] = [];
  if (opts.status) conditions.push(eq(shipments.status, opts.status));
  if (opts.q) {
    const pattern = `%${escapeLike(opts.q)}%`;
    const match = or(
      ilike(shipments.trackingNumber, pattern),
      ilike(shipments.customerName, pattern),
      ilike(shipments.reference, pattern),
      ilike(shipments.destination, pattern)
    );
    if (match) conditions.push(match);
  }

  const rows = await db
    .select()
    .from(shipments)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(shipments.createdAt))
    .limit(PAGE_SIZE + 1)
    .offset((page - 1) * PAGE_SIZE);

  return { rows: rows.slice(0, PAGE_SIZE), hasNext: rows.length > PAGE_SIZE, page };
}

export async function getShipmentWithEvents(
  id: string
): Promise<{ shipment: ShipmentRow; events: ShipmentEventRow[] } | null> {
  if (!isUuid(id)) return null;
  const db = getDb();
  const [shipment] = await db.select().from(shipments).where(eq(shipments.id, id)).limit(1);
  if (!shipment) return null;
  const events = await db
    .select()
    .from(shipmentEvents)
    .where(eq(shipmentEvents.shipmentId, id))
    .orderBy(desc(shipmentEvents.occurredAt), desc(shipmentEvents.createdAt));
  return { shipment, events };
}

export type NewShipmentInput = {
  trackingNumber?: string;
  status: ShipmentStatus;
  origin?: string | null;
  destination?: string | null;
  estimatedDelivery?: Date | null;
  customerName?: string | null;
  reference?: string | null;
  notes?: string | null;
  firstEvent: { description: string; location?: string | null; occurredAt: Date };
};

export async function createShipment(input: NewShipmentInput): Promise<ShipmentRow> {
  const db = getDb();
  const custom = Boolean(input.trackingNumber);

  // Generated numbers retry on the (astronomically unlikely) collision;
  // a hand-typed number that's taken is reported back to the user.
  for (let attempt = 0; attempt < 5; attempt++) {
    const trackingNumber = input.trackingNumber ?? generateTrackingNumber();
    try {
      return await db.transaction(async (tx) => {
        const [created] = await tx
          .insert(shipments)
          .values({
            trackingNumber,
            status: input.status,
            origin: input.origin ?? null,
            destination: input.destination ?? null,
            estimatedDelivery: input.estimatedDelivery ?? null,
            customerName: input.customerName ?? null,
            reference: input.reference ?? null,
            notes: input.notes ?? null,
          })
          .returning();
        await tx.insert(shipmentEvents).values({
          shipmentId: created.id,
          status: input.status,
          location: input.firstEvent.location ?? null,
          description: input.firstEvent.description,
          occurredAt: input.firstEvent.occurredAt,
        });
        return created;
      });
    } catch (err) {
      if (!isUniqueViolation(err)) throw err;
      if (custom) throw new DuplicateTrackingNumberError();
    }
  }
  throw new Error("Could not generate a unique tracking number.");
}

export type ShipmentDetailsInput = {
  origin?: string | null;
  destination?: string | null;
  estimatedDelivery?: Date | null;
  customerName?: string | null;
  reference?: string | null;
  notes?: string | null;
};

export async function updateShipmentDetails(id: string, input: ShipmentDetailsInput) {
  if (!isUuid(id)) return;
  await getDb()
    .update(shipments)
    .set({
      origin: input.origin ?? null,
      destination: input.destination ?? null,
      estimatedDelivery: input.estimatedDelivery ?? null,
      customerName: input.customerName ?? null,
      reference: input.reference ?? null,
      notes: input.notes ?? null,
      updatedAt: new Date(),
    })
    .where(eq(shipments.id, id));
}

/** A shipment's status is always the status of its most recent event. */
async function syncShipmentStatus(tx: Tx, shipmentId: string) {
  const [latest] = await tx
    .select({ status: shipmentEvents.status })
    .from(shipmentEvents)
    .where(eq(shipmentEvents.shipmentId, shipmentId))
    .orderBy(desc(shipmentEvents.occurredAt), desc(shipmentEvents.createdAt))
    .limit(1);

  await tx
    .update(shipments)
    .set({ ...(latest ? { status: latest.status } : {}), updatedAt: new Date() })
    .where(eq(shipments.id, shipmentId));
}

export async function addShipmentEvent(
  shipmentId: string,
  event: { status: ShipmentStatus; location?: string | null; description: string; occurredAt: Date }
) {
  if (!isUuid(shipmentId)) return;
  await getDb().transaction(async (tx) => {
    await tx.insert(shipmentEvents).values({
      shipmentId,
      status: event.status,
      location: event.location ?? null,
      description: event.description,
      occurredAt: event.occurredAt,
    });
    await syncShipmentStatus(tx, shipmentId);
  });
}

export async function deleteShipmentEvent(shipmentId: string, eventId: string) {
  if (!isUuid(shipmentId) || !isUuid(eventId)) return;
  await getDb().transaction(async (tx) => {
    await tx
      .delete(shipmentEvents)
      .where(and(eq(shipmentEvents.id, eventId), eq(shipmentEvents.shipmentId, shipmentId)));
    await syncShipmentStatus(tx, shipmentId);
  });
}

export async function deleteShipment(id: string) {
  if (!isUuid(id)) return;
  await getDb().delete(shipments).where(eq(shipments.id, id));
}

/** Public, customer-safe view of a shipment — internal fields are deliberately never selected. */
export async function findPublicShipment(trackingNumber: string): Promise<Shipment | null> {
  const db = getDb();
  const [row] = await db
    .select({
      id: shipments.id,
      trackingNumber: shipments.trackingNumber,
      status: shipments.status,
      origin: shipments.origin,
      destination: shipments.destination,
      estimatedDelivery: shipments.estimatedDelivery,
    })
    .from(shipments)
    .where(eq(shipments.trackingNumber, trackingNumber))
    .limit(1);
  if (!row) return null;

  const events = await db
    .select({
      timestamp: shipmentEvents.occurredAt,
      status: shipmentEvents.status,
      location: shipmentEvents.location,
      description: shipmentEvents.description,
    })
    .from(shipmentEvents)
    .where(eq(shipmentEvents.shipmentId, row.id))
    .orderBy(desc(shipmentEvents.occurredAt), desc(shipmentEvents.createdAt));

  return {
    trackingNumber: row.trackingNumber,
    status: row.status,
    origin: row.origin ?? undefined,
    destination: row.destination ?? undefined,
    estimatedDelivery: row.estimatedDelivery?.toISOString(),
    events: events.map((e) => ({
      timestamp: e.timestamp.toISOString(),
      status: e.status,
      location: e.location ?? undefined,
      description: e.description,
    })),
  };
}

/* ------------------------------------------------------------------ */
/* Inquiries                                                           */
/* ------------------------------------------------------------------ */

export type InquiryStatus = InquiryRow["status"];
export type InquiryType = InquiryRow["type"];

export type NewInquiryInput = {
  type: InquiryType;
  name: string;
  company?: string | null;
  email: string;
  phone?: string | null;
  category?: string | null;
  quantity?: string | null;
  location?: string | null;
  message: string;
  additional?: string | null;
  details?: ShipmentRequestDetails | null;
};

export async function createInquiry(input: NewInquiryInput) {
  await getDb().insert(inquiries).values({
    type: input.type,
    name: input.name,
    company: input.company ?? null,
    email: input.email,
    phone: input.phone ?? null,
    category: input.category ?? null,
    quantity: input.quantity ?? null,
    location: input.location ?? null,
    message: input.message,
    additional: input.additional ?? null,
    details: input.details ?? null,
  });
}

export async function listInquiries(opts: { status?: InquiryStatus; type?: InquiryType; page?: number }) {
  const page = Math.max(1, opts.page ?? 1);
  const conditions: SQL[] = [];
  if (opts.status) conditions.push(eq(inquiries.status, opts.status));
  if (opts.type) conditions.push(eq(inquiries.type, opts.type));

  const rows = await getDb()
    .select()
    .from(inquiries)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(inquiries.createdAt))
    .limit(PAGE_SIZE + 1)
    .offset((page - 1) * PAGE_SIZE);

  return { rows: rows.slice(0, PAGE_SIZE), hasNext: rows.length > PAGE_SIZE, page };
}

export async function getInquiry(id: string): Promise<InquiryRow | null> {
  if (!isUuid(id)) return null;
  const [row] = await getDb().select().from(inquiries).where(eq(inquiries.id, id)).limit(1);
  return row ?? null;
}

/**
 * Records that staff created a tracked shipment from a shipment request, and
 * moves the request from "new" to "contacted" (never backwards). Does nothing
 * if the inquiry isn't a shipment request or is already linked.
 */
export async function linkInquiryToShipment(inquiryId: string, shipmentId: string) {
  if (!isUuid(inquiryId) || !isUuid(shipmentId)) return;
  await getDb()
    .update(inquiries)
    .set({
      shipmentId,
      status: sql<InquiryStatus>`case when ${inquiries.status} = 'new' then 'contacted'::inquiry_status else ${inquiries.status} end`,
    })
    .where(and(eq(inquiries.id, inquiryId), eq(inquiries.type, "shipment"), isNull(inquiries.shipmentId)));
}

export async function getShipmentSummary(id: string) {
  if (!isUuid(id)) return null;
  const [row] = await getDb()
    .select({ id: shipments.id, trackingNumber: shipments.trackingNumber, status: shipments.status })
    .from(shipments)
    .where(eq(shipments.id, id))
    .limit(1);
  return row ?? null;
}

export async function setInquiryStatus(id: string, status: InquiryStatus) {
  if (!isUuid(id)) return;
  await getDb().update(inquiries).set({ status }).where(eq(inquiries.id, id));
}

/* ------------------------------------------------------------------ */
/* Dashboard overview                                                  */
/* ------------------------------------------------------------------ */

export async function getDashboardOverview() {
  const db = getDb();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [[inProgress], [delayed], [delivered], [newInquiries], recentShipments, recentInquiries] =
    await Promise.all([
      db
        .select({ n: count() })
        .from(shipments)
        .where(inArray(shipments.status, ["processing", "in_transit", "out_for_delivery"])),
      db.select({ n: count() }).from(shipments).where(eq(shipments.status, "delayed")),
      db
        .select({ n: count() })
        .from(shipments)
        .where(and(eq(shipments.status, "delivered"), gte(shipments.updatedAt, thirtyDaysAgo))),
      db.select({ n: count() }).from(inquiries).where(eq(inquiries.status, "new")),
      db.select().from(shipments).orderBy(desc(shipments.updatedAt)).limit(5),
      db.select().from(inquiries).orderBy(desc(inquiries.createdAt)).limit(5),
    ]);

  return {
    stats: {
      inProgress: inProgress.n,
      delayed: delayed.n,
      deliveredLast30Days: delivered.n,
      newInquiries: newInquiries.n,
    },
    recentShipments,
    recentInquiries,
  };
}

/* ------------------------------------------------------------------ */
/* Login throttling                                                    */
/* ------------------------------------------------------------------ */

export const LOGIN_WINDOW_MINUTES = 15;
export const LOGIN_MAX_FAILURES = 8;

export async function countRecentLoginFailures(ip: string): Promise<number> {
  const since = new Date(Date.now() - LOGIN_WINDOW_MINUTES * 60 * 1000);
  const [row] = await getDb()
    .select({ n: count() })
    .from(loginAttempts)
    .where(and(eq(loginAttempts.ip, ip), gte(loginAttempts.createdAt, since)));
  return row.n;
}

export async function recordLoginFailure(ip: string) {
  const db = getDb();
  await db.insert(loginAttempts).values({ ip });
  // Housekeeping: nothing older than a day is ever useful.
  await db.delete(loginAttempts).where(lt(loginAttempts.createdAt, new Date(Date.now() - 24 * 60 * 60 * 1000)));
}
