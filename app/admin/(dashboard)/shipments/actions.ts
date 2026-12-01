"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import {
  DuplicateTrackingNumberError,
  addShipmentEvent,
  createShipment,
  deleteShipment,
  deleteShipmentEvent,
  linkInquiryToShipment,
  updateShipmentDetails,
} from "@/lib/db/queries";
import {
  addEventSchema,
  createShipmentSchema,
  formToObject,
  updateShipmentSchema,
} from "@/lib/admin-validation";
import type { FormState } from "@/lib/form-state";

const DETAIL_KEYS = ["origin", "destination", "estimatedDate", "customerName", "reference", "notes"];

export async function createShipmentAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const raw = formToObject(formData, [
    "trackingNumber",
    "status",
    ...DETAIL_KEYS,
    "eventDescription",
    "eventLocation",
    "eventTime",
  ]);
  const parsed = createShipmentSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
      values: raw,
    };
  }
  const v = parsed.data;

  let id: string;
  try {
    const created = await createShipment({
      trackingNumber: v.trackingNumber ?? undefined,
      status: v.status,
      origin: v.origin,
      destination: v.destination,
      estimatedDelivery: v.estimatedDate,
      customerName: v.customerName,
      reference: v.reference,
      notes: v.notes,
      firstEvent: {
        description: v.eventDescription ?? "Shipment created.",
        location: v.eventLocation,
        occurredAt: v.eventTime,
      },
    });
    id = created.id;
  } catch (err) {
    if (err instanceof DuplicateTrackingNumberError) {
      return {
        error: "Please fix the highlighted fields.",
        fieldErrors: { trackingNumber: ["That tracking number is already in use."] },
        values: raw,
      };
    }
    console.error("createShipment failed:", err);
    return { error: "Couldn't save the shipment. Please try again.", values: raw };
  }

  // Created from a customer's shipment request? Link the two (best-effort —
  // the shipment already exists, so a failure here must not lose it).
  const inquiryId = String(formData.get("inquiryId") ?? "");
  if (inquiryId) {
    try {
      await linkInquiryToShipment(inquiryId, id);
    } catch (err) {
      console.error("linkInquiryToShipment failed:", err);
    }
  }

  revalidatePath("/admin", "layout");
  redirect(`/admin/shipments/${id}`);
}

export async function updateShipmentAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");

  const raw = formToObject(formData, DETAIL_KEYS);
  const parsed = updateShipmentSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
      values: raw,
    };
  }
  const v = parsed.data;

  try {
    await updateShipmentDetails(id, {
      origin: v.origin,
      destination: v.destination,
      estimatedDelivery: v.estimatedDate,
      customerName: v.customerName,
      reference: v.reference,
      notes: v.notes,
    });
  } catch (err) {
    console.error("updateShipment failed:", err);
    return { error: "Couldn't save changes. Please try again.", values: raw };
  }

  revalidatePath("/admin", "layout");
  return { success: "Details saved." };
}

export async function addEventAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");

  const raw = formToObject(formData, ["status", "location", "description", "occurredAt"]);
  const parsed = addEventSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
      values: raw,
    };
  }

  try {
    await addShipmentEvent(id, parsed.data);
  } catch (err) {
    console.error("addShipmentEvent failed:", err);
    return { error: "Couldn't add the update. Please try again.", values: raw };
  }

  revalidatePath("/admin", "layout");
  return { success: "Update added. Customers can see it now." };
}

export async function deleteEventAction(formData: FormData) {
  await requireAdmin();
  const shipmentId = String(formData.get("shipmentId") ?? "");
  const eventId = String(formData.get("eventId") ?? "");
  await deleteShipmentEvent(shipmentId, eventId);
  revalidatePath("/admin", "layout");
}

export async function deleteShipmentAction(formData: FormData) {
  await requireAdmin();
  await deleteShipment(String(formData.get("id") ?? ""));
  revalidatePath("/admin", "layout");
  redirect("/admin/shipments");
}
