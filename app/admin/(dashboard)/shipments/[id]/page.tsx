import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddEventForm } from "@/components/admin/AddEventForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { CopyLinkButton } from "@/components/admin/CopyButton";
import { ShipmentForm } from "@/components/admin/ShipmentForm";
import { ShipmentStatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/button";
import { getShipmentWithEvents } from "@/lib/db/queries";
import { formatDateTime, toDateInput } from "@/lib/format";
import { STATUS_LABELS } from "@/lib/tracking-shared";
import { deleteEventAction, deleteShipmentAction, updateShipmentAction } from "../actions";

export const metadata: Metadata = { title: "Shipment" };
export const dynamic = "force-dynamic";

export default async function ShipmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getShipmentWithEvents(id);
  if (!data) notFound();
  const { shipment, events } = data;

  const trackingPath = `/track?number=${encodeURIComponent(shipment.trackingNumber)}`;

  return (
    <>
      <p className="text-sm text-brand-inkSoft mb-4">
        <Link href="/admin/shipments" className="hover:text-brand-ink">
          Shipments
        </Link>{" "}
        / {shipment.trackingNumber}
      </p>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-10">
        <div>
          <h1 className="font-display font-extrabold text-2xl md:text-3xl text-brand-ink break-all">
            {shipment.trackingNumber}
          </h1>
          <div className="mt-3 flex items-center gap-3">
            <ShipmentStatusBadge status={shipment.status} />
            <span className="text-sm text-brand-inkSoft">Last updated {formatDateTime(shipment.updatedAt)}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <CopyLinkButton path={trackingPath} />
          <Button asChild variant="secondary" size="sm">
            <Link href={trackingPath} target="_blank">
              View as customer
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-10">
          <section className="border border-border rounded-sm bg-brand-surface p-6">
            <h2 className="font-display font-bold text-lg text-brand-ink mb-5">Post an update</h2>
            <AddEventForm shipmentId={shipment.id} currentStatus={shipment.status} />
          </section>

          <section>
            <h2 className="font-display font-bold text-lg text-brand-ink mb-5">History</h2>
            {events.length === 0 ? (
              <p className="text-sm text-brand-inkSoft">No updates yet.</p>
            ) : (
              <ol className="border-l border-border ml-1.5">
                {events.map((e, i) => (
                  <li key={e.id} className="relative pl-7 pb-7 last:pb-0">
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[6px] top-1.5 h-3 w-3 rounded-full border-2 ${
                        i === 0 ? "bg-brand-teal border-brand-teal" : "bg-brand-surface border-border-strong"
                      }`}
                    />
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-display font-bold text-sm text-brand-ink">
                          {STATUS_LABELS[e.status]}
                          {e.location ? ` — ${e.location}` : ""}
                        </p>
                        <p className="text-sm text-brand-inkSoft mt-0.5">{e.description}</p>
                        <p className="text-[0.78rem] text-brand-inkSoft mt-1">{formatDateTime(e.occurredAt)}</p>
                      </div>
                      <form action={deleteEventAction}>
                        <input type="hidden" name="shipmentId" value={shipment.id} />
                        <input type="hidden" name="eventId" value={e.id} />
                        <ConfirmButton
                          variant="link"
                          size="sm"
                          className="text-red-700 h-auto px-0"
                          message="Remove this update? Customers will no longer see it."
                        >
                          Remove
                        </ConfirmButton>
                      </form>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <div className="lg:col-span-5 space-y-10">
          <section className="border border-border rounded-sm bg-brand-surface p-6">
            <h2 className="font-display font-bold text-lg text-brand-ink mb-5">Details</h2>
            <ShipmentForm
              mode="edit"
              action={updateShipmentAction}
              initial={{
                id: shipment.id,
                origin: shipment.origin,
                destination: shipment.destination,
                estimatedDate: toDateInput(shipment.estimatedDelivery),
                customerName: shipment.customerName,
                reference: shipment.reference,
                notes: shipment.notes,
              }}
            />
          </section>

          <section className="border border-red-200 rounded-sm p-6">
            <h2 className="font-display font-bold text-sm text-red-800 mb-2">Delete shipment</h2>
            <p className="text-sm text-brand-inkSoft mb-4">
              Permanently removes this shipment and its history. The tracking number will stop working.
            </p>
            <form action={deleteShipmentAction}>
              <input type="hidden" name="id" value={shipment.id} />
              <ConfirmButton
                variant="secondary"
                size="sm"
                className="border-red-300 text-red-800 hover:bg-red-50 hover:border-red-400"
                message={`Delete ${shipment.trackingNumber} permanently?`}
              >
                Delete shipment
              </ConfirmButton>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
