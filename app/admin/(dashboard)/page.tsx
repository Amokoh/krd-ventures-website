import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { InquiryStatusBadge, ShipmentStatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/button";
import { getDashboardOverview } from "@/lib/db/queries";
import { formatDate, formatDateTime } from "@/lib/format";
import { INQUIRY_TYPE_LABELS } from "@/lib/inquiry-labels";

// Always read live data — never serve a cached dashboard.
export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const { stats, recentShipments, recentInquiries } = await getDashboardOverview();

  const cards = [
    { label: "Shipments in progress", value: stats.inProgress, href: "/admin/shipments" },
    { label: "Delayed", value: stats.delayed, href: "/admin/shipments?status=delayed", warn: stats.delayed > 0 },
    { label: "Delivered (last 30 days)", value: stats.deliveredLast30Days, href: "/admin/shipments?status=delivered" },
    { label: "New inquiries", value: stats.newInquiries, href: "/admin/inquiries?status=new", warn: stats.newInquiries > 0 },
  ];

  return (
    <>
      <PageHeader
        title="Overview"
        actions={
          <Button asChild>
            <Link href="/admin/shipments/new">New shipment</Link>
          </Button>
        }
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="border border-border rounded-sm bg-brand-surface p-5 hover:border-brand-teal transition-colors"
          >
            <p className="text-sm text-brand-inkSoft">{card.label}</p>
            <p
              className={`font-display font-extrabold text-4xl mt-2 ${card.warn ? "text-amber-700" : "text-brand-ink"}`}
            >
              {card.value}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-10">
        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-display font-bold text-lg text-brand-ink">Recently updated shipments</h2>
            <Link href="/admin/shipments" className="text-sm text-brand-teal font-semibold">
              View all
            </Link>
          </div>
          {recentShipments.length === 0 ? (
            <Empty>No shipments yet. Create the first one to start tracking.</Empty>
          ) : (
            <ul className="border border-border rounded-sm bg-brand-surface divide-y divide-border">
              {recentShipments.map((s) => (
                <li key={s.id}>
                  <Link href={`/admin/shipments/${s.id}`} className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-brand-bgAlt">
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-brand-ink truncate">{s.trackingNumber}</p>
                      <p className="text-[0.78rem] text-brand-inkSoft truncate">
                        {s.destination ?? "No destination"} · updated {formatDate(s.updatedAt)}
                      </p>
                    </div>
                    <ShipmentStatusBadge status={s.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-display font-bold text-lg text-brand-ink">Latest inquiries</h2>
            <Link href="/admin/inquiries" className="text-sm text-brand-teal font-semibold">
              View all
            </Link>
          </div>
          {recentInquiries.length === 0 ? (
            <Empty>No inquiries yet. Quote requests and contact messages will appear here.</Empty>
          ) : (
            <ul className="border border-border rounded-sm bg-brand-surface divide-y divide-border">
              {recentInquiries.map((q) => (
                <li key={q.id}>
                  <Link href={`/admin/inquiries/${q.id}`} className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-brand-bgAlt">
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-brand-ink truncate">
                        {q.name}
                        {q.company ? ` · ${q.company}` : ""}
                      </p>
                      <p className="text-[0.78rem] text-brand-inkSoft truncate">
                        {INQUIRY_TYPE_LABELS[q.type]}{q.category ? ` — ${q.category}` : ""} ·{" "}
                        {formatDateTime(q.createdAt)}
                      </p>
                    </div>
                    <InquiryStatusBadge status={q.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="border border-dashed border-border-strong rounded-sm p-6 text-sm text-brand-inkSoft">{children}</div>
  );
}
