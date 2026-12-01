import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { Pagination } from "@/components/admin/Pagination";
import { ShipmentStatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { listShipments } from "@/lib/db/queries";
import { formatDate } from "@/lib/format";
import { SHIPMENT_STATUSES, STATUS_LABELS, type ShipmentStatus } from "@/lib/tracking-shared";

export const metadata: Metadata = { title: "Shipments" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<{ q?: string; status?: string; page?: string }>;

export default async function ShipmentsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = sp.q?.trim() || undefined;
  const status = SHIPMENT_STATUSES.includes(sp.status as ShipmentStatus) ? (sp.status as ShipmentStatus) : undefined;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  const { rows, hasNext } = await listShipments({ q, status, page });

  return (
    <>
      <PageHeader
        title="Shipments"
        description="Create shipments and post updates — customers see them on the tracking page."
        actions={
          <Button asChild>
            <Link href="/admin/shipments/new">New shipment</Link>
          </Button>
        }
      />

      <form method="get" className="flex flex-col sm:flex-row gap-3 mb-6">
        <Input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search tracking number, customer, reference or destination"
          aria-label="Search shipments"
          className="sm:flex-1"
        />
        <NativeSelect name="status" defaultValue={status ?? ""} aria-label="Filter by status" className="sm:w-48">
          <option value="">All statuses</option>
          {SHIPMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </NativeSelect>
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      {rows.length === 0 ? (
        <div className="border border-dashed border-border-strong rounded-sm p-8 text-brand-inkSoft">
          {q || status ? "No shipments match those filters." : "No shipments yet. Create the first one to start tracking."}
        </div>
      ) : (
        <div className="border border-border rounded-sm bg-brand-surface overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-brand-inkSoft border-b border-border">
                <th className="font-semibold px-4 py-3">Tracking number</th>
                <th className="font-semibold px-4 py-3">Status</th>
                <th className="font-semibold px-4 py-3">Destination</th>
                <th className="font-semibold px-4 py-3">Customer</th>
                <th className="font-semibold px-4 py-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((s) => (
                <tr key={s.id} className="hover:bg-brand-bgAlt">
                  <td className="px-4 py-3">
                    <Link href={`/admin/shipments/${s.id}`} className="font-display font-bold text-brand-ink hover:text-brand-teal">
                      {s.trackingNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <ShipmentStatusBadge status={s.status} />
                  </td>
                  <td className="px-4 py-3 text-brand-inkSoft">{s.destination ?? "—"}</td>
                  <td className="px-4 py-3 text-brand-inkSoft">{s.customerName ?? "—"}</td>
                  <td className="px-4 py-3 text-brand-inkSoft whitespace-nowrap">{formatDate(s.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination basePath="/admin/shipments" params={{ q, status }} page={page} hasNext={hasNext} />
    </>
  );
}
