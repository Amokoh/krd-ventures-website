import { index, jsonb, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { SHIPMENT_STATUSES } from "@/lib/tracking-shared";
import type { ShipmentRequestDetails } from "@/lib/shipment-request";

export const shipmentStatusEnum = pgEnum("shipment_status", SHIPMENT_STATUSES);
export const inquiryTypeEnum = pgEnum("inquiry_type", ["quote", "contact", "shipment"]);
export const inquiryStatusEnum = pgEnum("inquiry_status", ["new", "contacted", "closed"]);

export const shipments = pgTable(
  "shipments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Public identifier customers use to track. Unguessable by design. */
    trackingNumber: text("tracking_number").notNull().unique(),
    status: shipmentStatusEnum("status").notNull().default("processing"),
    origin: text("origin"),
    destination: text("destination"),
    estimatedDelivery: timestamp("estimated_delivery", { withTimezone: true }),
    // Internal-only fields — never returned by the public tracking lookup.
    customerName: text("customer_name"),
    reference: text("reference"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("shipments_status_idx").on(t.status), index("shipments_created_at_idx").on(t.createdAt)]
);

export const shipmentEvents = pgTable(
  "shipment_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    shipmentId: uuid("shipment_id")
      .notNull()
      .references(() => shipments.id, { onDelete: "cascade" }),
    status: shipmentStatusEnum("status").notNull(),
    location: text("location"),
    description: text("description").notNull(),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("shipment_events_shipment_idx").on(t.shipmentId, t.occurredAt)]
);

export const inquiries = pgTable(
  "inquiries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: inquiryTypeEnum("type").notNull(),
    status: inquiryStatusEnum("status").notNull().default("new"),
    name: text("name").notNull(),
    company: text("company"),
    email: text("email").notNull(),
    phone: text("phone"),
    category: text("category"),
    quantity: text("quantity"),
    location: text("location"),
    /** Quote: the requirements. Contact: the message. */
    message: text("message").notNull(),
    additional: text("additional"),
    /** Type-specific fields (currently: the route/cargo details of a shipment request). */
    details: jsonb("details").$type<ShipmentRequestDetails>(),
    /** The tracked shipment staff created from this request, if any. */
    shipmentId: uuid("shipment_id").references(() => shipments.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("inquiries_status_idx").on(t.status), index("inquiries_created_at_idx").on(t.createdAt)]
);

export type ShipmentRow = typeof shipments.$inferSelect;
export type ShipmentEventRow = typeof shipmentEvents.$inferSelect;
export type InquiryRow = typeof inquiries.$inferSelect;

/** Failed admin sign-ins, used to throttle brute-force attempts per IP. */
export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ip: text("ip").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("login_attempts_ip_idx").on(t.ip, t.createdAt)]
);
