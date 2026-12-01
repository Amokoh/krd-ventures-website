"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { FieldError, FormBanner } from "@/components/admin/form-bits";
import { SHIPMENT_STATUSES, STATUS_LABELS } from "@/lib/tracking-shared";
import type { FormState } from "@/lib/form-state";

export type ShipmentFormInitial = {
  id?: string;
  origin?: string | null;
  destination?: string | null;
  estimatedDate?: string;
  customerName?: string | null;
  reference?: string | null;
  notes?: string | null;
};

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

export function ShipmentForm({
  mode,
  action,
  initial = {},
  inquiryId,
}: {
  mode: "create" | "edit";
  action: Action;
  initial?: ShipmentFormInitial;
  /** When creating a shipment from a customer's shipment request. */
  inquiryId?: string;
}) {
  const [state, formAction] = useActionState(action, {} as FormState);
  const errors = state.fieldErrors ?? {};
  // Echoed back on error (React 19 resets uncontrolled fields after every action).
  const val = (key: string, fallback: string | null | undefined = "") => state.values?.[key] ?? fallback ?? "";

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {mode === "edit" && <input type="hidden" name="id" value={initial.id} />}
      {mode === "create" && inquiryId && <input type="hidden" name="inquiryId" value={inquiryId} />}

      {mode === "create" && (
        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <Label htmlFor="trackingNumber">Tracking number</Label>
            <Input
              id="trackingNumber"
              name="trackingNumber"
              placeholder="Leave blank to generate one"
              autoComplete="off"
              invalid={!!errors.trackingNumber}
              defaultValue={val("trackingNumber")}
            />
            <FieldError messages={errors.trackingNumber} />
          </div>
          <div>
            <Label htmlFor="status">Starting status *</Label>
            <NativeSelect id="status" name="status" defaultValue={val("status", "processing")} invalid={!!errors.status}>
              {SHIPMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </NativeSelect>
            <FieldError messages={errors.status} />
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <Label htmlFor="origin">From (city or hub)</Label>
          <Input id="origin" name="origin" invalid={!!errors.origin} defaultValue={val("origin", initial.origin)} />
          <FieldError messages={errors.origin} />
        </div>
        <div>
          <Label htmlFor="destination">To (city or hub)</Label>
          <Input
            id="destination"
            name="destination"
            invalid={!!errors.destination}
            defaultValue={val("destination", initial.destination)}
          />
          <FieldError messages={errors.destination} />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <Label htmlFor="estimatedDate">Estimated delivery date</Label>
          <Input
            id="estimatedDate"
            name="estimatedDate"
            type="date"
            invalid={!!errors.estimatedDate}
            defaultValue={val("estimatedDate", initial.estimatedDate)}
          />
          <FieldError messages={errors.estimatedDate} />
        </div>
        <div>
          <Label htmlFor="reference">Order / PO reference (internal)</Label>
          <Input
            id="reference"
            name="reference"
            invalid={!!errors.reference}
            defaultValue={val("reference", initial.reference)}
          />
          <FieldError messages={errors.reference} />
        </div>
      </div>

      <div>
        <Label htmlFor="customerName">Customer (internal)</Label>
        <Input
          id="customerName"
          name="customerName"
          invalid={!!errors.customerName}
          defaultValue={val("customerName", initial.customerName)}
        />
        <p className="text-[0.78rem] text-brand-inkSoft mt-1.5">
          Internal only — never shown on the public tracking page.
        </p>
        <FieldError messages={errors.customerName} />
      </div>

      <div>
        <Label htmlFor="notes">Internal notes</Label>
        <Textarea id="notes" name="notes" rows={3} invalid={!!errors.notes} defaultValue={val("notes", initial.notes)} />
        <FieldError messages={errors.notes} />
      </div>

      {mode === "create" && (
        <fieldset className="border border-border rounded-sm p-5 space-y-5">
          <legend className="px-2 font-display font-bold text-sm text-brand-ink">First update shown to the customer</legend>
          <div>
            <Label htmlFor="eventDescription">Message</Label>
            <Input
              id="eventDescription"
              name="eventDescription"
              placeholder="Shipment created."
              invalid={!!errors.eventDescription}
              defaultValue={val("eventDescription")}
            />
            <FieldError messages={errors.eventDescription} />
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <Label htmlFor="eventLocation">Location</Label>
              <Input id="eventLocation" name="eventLocation" invalid={!!errors.eventLocation} defaultValue={val("eventLocation")} />
              <FieldError messages={errors.eventLocation} />
            </div>
            <div>
              <Label htmlFor="eventTime">Date &amp; time (EAT)</Label>
              <Input
                id="eventTime"
                name="eventTime"
                type="datetime-local"
                invalid={!!errors.eventTime}
                defaultValue={val("eventTime")}
              />
              <p className="text-[0.78rem] text-brand-inkSoft mt-1.5">Leave blank for right now.</p>
              <FieldError messages={errors.eventTime} />
            </div>
          </div>
        </fieldset>
      )}

      <FormBanner error={state.error} success={state.success} />

      <SubmitButton pendingLabel={mode === "create" ? "Creating..." : "Saving..."}>
        {mode === "create" ? "Create shipment" : "Save details"}
      </SubmitButton>
    </form>
  );
}
