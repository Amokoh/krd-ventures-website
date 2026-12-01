import { cn } from "@/lib/utils";
import { STATUS_LABELS, type ShipmentStatus } from "@/lib/tracking-shared";

const base = "inline-flex items-center rounded-sm px-2.5 py-1 font-display font-bold text-[0.7rem] uppercase tracking-wide whitespace-nowrap";

export function ShipmentStatusBadge({ status }: { status: ShipmentStatus }) {
  return (
    <span
      className={cn(
        base,
        status === "delivered" && "bg-brand-teal text-white",
        status === "delayed" && "bg-amber-100 text-amber-900",
        (status === "in_transit" || status === "out_for_delivery") && "bg-brand-tealSoft text-brand-teal",
        status === "processing" && "bg-brand-bgAlt text-brand-inkSoft border border-border"
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

const INQUIRY_LABELS = { new: "New", contacted: "Contacted", closed: "Closed" } as const;

export function InquiryStatusBadge({ status }: { status: keyof typeof INQUIRY_LABELS }) {
  return (
    <span
      className={cn(
        base,
        status === "new" && "bg-amber-100 text-amber-900",
        status === "contacted" && "bg-brand-tealSoft text-brand-teal",
        status === "closed" && "bg-brand-bgAlt text-brand-inkSoft border border-border"
      )}
    >
      {INQUIRY_LABELS[status]}
    </span>
  );
}
