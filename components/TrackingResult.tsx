import { cn } from "@/lib/utils";
import { STATUS_LABELS, type Shipment, type ShipmentStatus } from "@/lib/tracking-shared";

const PROGRESS_STEPS: ShipmentStatus[] = ["processing", "in_transit", "out_for_delivery", "delivered"];

function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  }).format(new Date(iso));
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeZone: "Africa/Nairobi",
  }).format(new Date(iso));
}

/** A delayed shipment keeps the progress bar at the last non-delayed stage. */
function progressIndex(shipment: Shipment): number {
  const effective =
    shipment.status === "delayed"
      ? (shipment.events.find((e) => e.status !== "delayed")?.status ?? "processing")
      : shipment.status;
  return Math.max(0, PROGRESS_STEPS.indexOf(effective));
}

export function TrackingResult({ shipment, isDemo }: { shipment: Shipment; isDemo: boolean }) {
  const current = progressIndex(shipment);
  const delayed = shipment.status === "delayed";

  return (
    <div className="space-y-8">
      {isDemo && (
        <div className="border border-amber-300 bg-amber-50 rounded-sm px-4 py-3 text-[0.85rem] text-amber-900">
          <strong>Demo data.</strong> This is a sample shipment for previewing the tracking page — it
          is not a real KRD Ventures delivery.
        </div>
      )}

      <div className="border border-border rounded-sm bg-brand-surface p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[0.78rem] text-brand-inkSoft mb-1">Tracking number</p>
            <p className="font-display font-extrabold text-2xl text-brand-ink break-all">
              {shipment.trackingNumber}
            </p>
          </div>
          <span
            className={cn(
              "inline-flex items-center rounded-sm px-3 py-1.5 font-display font-bold text-xs uppercase tracking-wide",
              delayed
                ? "bg-amber-100 text-amber-900"
                : shipment.status === "delivered"
                  ? "bg-brand-teal text-white"
                  : "bg-brand-tealSoft text-brand-teal"
            )}
          >
            {STATUS_LABELS[shipment.status]}
          </span>
        </div>

        {/* Progress */}
        <ol className="grid grid-cols-4 gap-2 mt-8" aria-label="Delivery progress">
          {PROGRESS_STEPS.map((step, i) => {
            const reached = i <= current;
            return (
              <li key={step} className="text-center">
                <div className="relative h-[2px] bg-border mb-3">
                  <div className={cn("absolute inset-0", reached ? "bg-brand-teal" : "bg-transparent")} />
                </div>
                <span
                  className={cn(
                    "font-display font-bold text-xs md:text-sm",
                    reached ? "text-brand-ink" : "text-brand-inkSoft"
                  )}
                >
                  {STATUS_LABELS[step]}
                </span>
              </li>
            );
          })}
        </ol>

        {(shipment.origin || shipment.destination || shipment.estimatedDelivery) && (
          <dl className="grid sm:grid-cols-3 gap-6 mt-8 pt-6 border-t border-border text-sm">
            {shipment.origin && (
              <div>
                <dt className="text-brand-inkSoft mb-1">From</dt>
                <dd className="text-brand-ink font-semibold">{shipment.origin}</dd>
              </div>
            )}
            {shipment.destination && (
              <div>
                <dt className="text-brand-inkSoft mb-1">To</dt>
                <dd className="text-brand-ink font-semibold">{shipment.destination}</dd>
              </div>
            )}
            {shipment.estimatedDelivery && shipment.status !== "delivered" && (
              <div>
                <dt className="text-brand-inkSoft mb-1">Estimated delivery</dt>
                <dd className="text-brand-ink font-semibold">{formatDate(shipment.estimatedDelivery)}</dd>
              </div>
            )}
          </dl>
        )}
      </div>

      {/* Event history */}
      <div>
        <h2 className="font-display font-bold text-lg text-brand-ink mb-5">Shipment history</h2>
        <ol className="border-l border-border ml-1.5">
          {shipment.events.map((event, i) => (
            <li key={`${event.timestamp}-${i}`} className="relative pl-7 pb-8 last:pb-0">
              <span
                className={cn(
                  "absolute -left-[6px] top-1.5 h-3 w-3 rounded-full border-2",
                  i === 0 ? "bg-brand-teal border-brand-teal" : "bg-brand-surface border-border-strong"
                )}
                aria-hidden="true"
              />
              <p className="font-display font-bold text-sm text-brand-ink">
                {STATUS_LABELS[event.status]}
                {event.location ? ` — ${event.location}` : ""}
              </p>
              <p className="text-sm text-brand-inkSoft mt-0.5">{event.description}</p>
              <p className="text-[0.78rem] text-brand-inkSoft mt-1">{formatDateTime(event.timestamp)}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
