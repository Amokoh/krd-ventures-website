"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { FieldError, FormBanner } from "@/components/admin/form-bits";
import { addEventAction } from "@/app/admin/(dashboard)/shipments/actions";
import { SHIPMENT_STATUSES, STATUS_LABELS, type ShipmentStatus } from "@/lib/tracking-shared";
import type { FormState } from "@/lib/form-state";

export function AddEventForm({ shipmentId, currentStatus }: { shipmentId: string; currentStatus: ShipmentStatus }) {
  const [state, formAction] = useActionState(addEventAction, {} as FormState);
  const errors = state.fieldErrors ?? {};
  const val = (key: string, fallback = "") => state.values?.[key] ?? fallback;

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="id" value={shipmentId} />

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <Label htmlFor="ev-status">New status *</Label>
          <NativeSelect id="ev-status" name="status" defaultValue={val("status", currentStatus)} invalid={!!errors.status}>
            {SHIPMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </NativeSelect>
          <FieldError messages={errors.status} />
        </div>
        <div>
          <Label htmlFor="ev-location">Location</Label>
          <Input id="ev-location" name="location" placeholder="City or hub" invalid={!!errors.location} defaultValue={val("location")} />
          <FieldError messages={errors.location} />
        </div>
      </div>

      <div>
        <Label htmlFor="ev-description">Message shown to the customer *</Label>
        <Input
          id="ev-description"
          name="description"
          placeholder="e.g. Arrived at the Mombasa hub."
          invalid={!!errors.description}
          defaultValue={val("description")}
        />
        <FieldError messages={errors.description} />
      </div>

      <div>
        <Label htmlFor="ev-time">Date &amp; time (EAT)</Label>
        <Input id="ev-time" name="occurredAt" type="datetime-local" invalid={!!errors.occurredAt} defaultValue={val("occurredAt")} />
        <p className="text-[0.78rem] text-brand-inkSoft mt-1.5">Leave blank for right now.</p>
        <FieldError messages={errors.occurredAt} />
      </div>

      <FormBanner error={state.error} success={state.success} />
      <SubmitButton pendingLabel="Adding...">Add update</SubmitButton>
    </form>
  );
}
