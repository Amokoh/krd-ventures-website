import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InquiryStatusBadge, ShipmentStatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/data/site";
import { getInquiry, getShipmentSummary } from "@/lib/db/queries";
import { formatDateTime } from "@/lib/format";
import { INQUIRY_TYPE_LABELS } from "@/lib/inquiry-labels";
import { DANGEROUS_LABELS, SERVICE_LABELS } from "@/lib/shipment-request";
import { setInquiryStatusAction } from "../actions";

export const metadata: Metadata = { title: "Inquiry" };
export const dynamic = "force-dynamic";

export default async function InquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inquiry = await getInquiry(id);
  if (!inquiry) notFound();

  const isShipment = inquiry.type === "shipment";
  const details = isShipment ? inquiry.details : null;
  const linked = inquiry.shipmentId ? await getShipmentSummary(inquiry.shipmentId) : null;

  const contactRows: [string, string | null][] = [
    ["Email", inquiry.email],
    ["Phone", inquiry.phone],
    ["Company", inquiry.company],
    ...(isShipment
      ? []
      : ([
          ["Category", inquiry.category],
          ["Quantity", inquiry.quantity],
          ["Delivery location", inquiry.location],
        ] as [string, string | null][])),
  ];

  const shipmentRows: [string, string | null, boolean?][] = details
    ? [
        ["Service", SERVICE_LABELS[details.service]],
        ["Collect from", `${details.origin.city}, ${details.origin.country}`],
        ["Deliver to", `${details.destination.city}, ${details.destination.country}`],
        ["Packages", details.packages ?? null],
        ["Total weight", details.weightKg ? `${details.weightKg} kg` : null],
        ["Dimensions", details.dimensions ?? null],
        ["Dangerous goods", DANGEROUS_LABELS[details.dangerousGoods], details.dangerousGoods !== "no"],
        ["Preferred pickup", details.pickupDate ?? null],
      ]
    : [];

  // Once a tracked shipment exists, "Reply" pre-fills an email with the tracking link.
  const trackingUrl = linked ? `${siteConfig.url}/track?number=${encodeURIComponent(linked.trackingNumber)}` : null;
  const replyHref = linked
    ? `mailto:${inquiry.email}?subject=${encodeURIComponent("Your KRD Ventures shipment")}&body=${encodeURIComponent(
        `Hello ${inquiry.name},\n\nYour shipment is booked. Your tracking number is ${linked.trackingNumber}.\n\nTrack it here: ${trackingUrl}\n\nKind regards,\nKRD Ventures`
      )}`
    : `mailto:${inquiry.email}`;

  return (
    <>
      <p className="text-sm text-brand-inkSoft mb-4">
        <Link href="/admin/inquiries" className="hover:text-brand-ink">
          Inquiries
        </Link>{" "}
        / {inquiry.name}
      </p>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-extrabold text-2xl md:text-3xl text-brand-ink">{inquiry.name}</h1>
          <div className="mt-3 flex items-center gap-3">
            <InquiryStatusBadge status={inquiry.status} />
            <span className="text-sm text-brand-inkSoft">
              {INQUIRY_TYPE_LABELS[inquiry.type]} · {formatDateTime(inquiry.createdAt)}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="sm">
            <a href={replyHref}>{linked ? "Email tracking number" : "Reply by email"}</a>
          </Button>
          {inquiry.phone && (
            <Button asChild variant="secondary" size="sm">
              <a href={`tel:${inquiry.phone}`}>Call</a>
            </Button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-8">
          {isShipment && (
            <section className="border border-border rounded-sm bg-brand-surface p-6">
              <h2 className="font-display font-bold text-sm text-brand-teal mb-4">Shipment details</h2>
              {details ? (
                <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
                  {shipmentRows
                    .filter(([, value]) => value)
                    .map(([label, value, warn]) => (
                      <div key={label}>
                        <dt className="text-brand-inkSoft">{label}</dt>
                        <dd className={`font-semibold break-words ${warn ? "text-amber-800" : "text-brand-ink"}`}>
                          {value}
                          {warn ? " — check before quoting" : ""}
                        </dd>
                      </div>
                    ))}
                </dl>
              ) : (
                <p className="text-sm text-brand-inkSoft">No structured details were stored for this request.</p>
              )}
            </section>
          )}

          <section className="border border-border rounded-sm bg-brand-surface p-6">
            <h2 className="font-display font-bold text-sm text-brand-teal mb-3">
              {inquiry.type === "quote" ? "Requirements" : inquiry.type === "shipment" ? "Cargo" : "Message"}
            </h2>
            <p className="whitespace-pre-wrap text-brand-ink leading-relaxed">{inquiry.message}</p>
          </section>

          {inquiry.additional && (
            <section className="border border-border rounded-sm bg-brand-surface p-6">
              <h2 className="font-display font-bold text-sm text-brand-teal mb-3">Additional information</h2>
              <p className="whitespace-pre-wrap text-brand-ink leading-relaxed">{inquiry.additional}</p>
            </section>
          )}
        </div>

        <div className="lg:col-span-5 space-y-8">
          {isShipment && (
            <section className="border border-border rounded-sm bg-brand-surface p-6">
              <h2 className="font-display font-bold text-sm text-brand-ink mb-4">Tracked shipment</h2>
              {linked ? (
                <div className="space-y-3">
                  <Link
                    href={`/admin/shipments/${linked.id}`}
                    className="font-display font-bold text-brand-teal hover:underline break-all"
                  >
                    {linked.trackingNumber}
                  </Link>
                  <div>
                    <ShipmentStatusBadge status={linked.status} />
                  </div>
                  <p className="text-sm text-brand-inkSoft">
                    Use &ldquo;Email tracking number&rdquo; above to send the customer their number and link.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-sm text-brand-inkSoft mb-4">
                    Once the quotation is accepted, create a tracked shipment. The route and customer are pre-filled,
                    and this request moves to Contacted.
                  </p>
                  <Button asChild size="sm">
                    <Link href={`/admin/shipments/new?fromInquiry=${inquiry.id}`}>Create tracked shipment</Link>
                  </Button>
                </>
              )}
            </section>
          )}

          <section className="border border-border rounded-sm bg-brand-surface p-6">
            <h2 className="font-display font-bold text-sm text-brand-ink mb-4">Contact</h2>
            <dl className="space-y-3 text-sm">
              {contactRows
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-brand-inkSoft">{label}</dt>
                    <dd className="text-brand-ink font-semibold break-words">{value}</dd>
                  </div>
                ))}
            </dl>
          </section>

          <section className="border border-border rounded-sm bg-brand-surface p-6">
            <h2 className="font-display font-bold text-sm text-brand-ink mb-4">Status</h2>
            <div className="flex flex-wrap gap-2">
              {(["new", "contacted", "closed"] as const).map((status) => (
                <form key={status} action={setInquiryStatusAction}>
                  <input type="hidden" name="id" value={inquiry.id} />
                  <input type="hidden" name="status" value={status} />
                  <Button
                    type="submit"
                    size="sm"
                    variant={inquiry.status === status ? "primary" : "secondary"}
                    disabled={inquiry.status === status}
                    className="capitalize"
                  >
                    Mark {status}
                  </Button>
                </form>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
