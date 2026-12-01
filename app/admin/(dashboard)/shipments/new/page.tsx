import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { ShipmentForm, type ShipmentFormInitial } from "@/components/admin/ShipmentForm";
import { getInquiry } from "@/lib/db/queries";
import { SERVICE_LABELS } from "@/lib/shipment-request";
import { createShipmentAction } from "../actions";

export const metadata: Metadata = { title: "New shipment" };
export const dynamic = "force-dynamic";

export default async function NewShipmentPage({
  searchParams,
}: {
  searchParams: Promise<{ fromInquiry?: string }>;
}) {
  const { fromInquiry } = await searchParams;

  // Pre-fill from a customer's shipment request, if one was passed and is still unlinked.
  const found = fromInquiry ? await getInquiry(fromInquiry) : null;
  const request = found && found.type === "shipment" && !found.shipmentId && found.details ? found : null;

  let initial: ShipmentFormInitial = {};
  if (request?.details) {
    const d = request.details;
    initial = {
      origin: `${d.origin.city}, ${d.origin.country}`,
      destination: `${d.destination.city}, ${d.destination.country}`,
      customerName: request.company ? `${request.name} (${request.company})` : request.name,
      notes: [
        `From website shipment request. ${SERVICE_LABELS[d.service]}.`,
        request.message,
        d.weightKg ? `Weight: ${d.weightKg} kg.` : null,
        d.dangerousGoods !== "no" ? `Dangerous goods: ${d.dangerousGoods}.` : null,
      ]
        .filter(Boolean)
        .join(" ")
        .slice(0, 2000),
    };
  }

  return (
    <>
      <p className="text-sm text-brand-inkSoft mb-4">
        <Link href="/admin/shipments" className="hover:text-brand-ink">
          Shipments
        </Link>{" "}
        / New
      </p>
      <PageHeader title="New shipment" description="A tracking number is generated automatically unless you enter your own." />

      {request && (
        <div className="max-w-2xl mb-6 border border-brand-teal/40 bg-brand-tealSoft rounded-sm px-4 py-3 text-sm text-brand-ink">
          Creating this from the shipment request by{" "}
          <Link href={`/admin/inquiries/${request.id}`} className="font-semibold underline underline-offset-2">
            {request.name}
          </Link>
          . Details are pre-filled — check them before saving.
        </div>
      )}

      <div className="max-w-2xl">
        <ShipmentForm mode="create" action={createShipmentAction} initial={initial} inquiryId={request?.id} />
      </div>
    </>
  );
}
