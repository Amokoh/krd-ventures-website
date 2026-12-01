import type { Metadata } from "next";
import Link from "next/link";
import { InquiryStatusBadge } from "@/components/admin/StatusBadge";
import { PageHeader } from "@/components/admin/PageHeader";
import { Pagination } from "@/components/admin/Pagination";
import { listInquiries, type InquiryStatus, type InquiryType } from "@/lib/db/queries";
import { formatDateTime } from "@/lib/format";
import { INQUIRY_TYPE_LABELS } from "@/lib/inquiry-labels";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Inquiries" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<{ status?: string; type?: string; page?: string }>;

const STATUSES: InquiryStatus[] = ["new", "contacted", "closed"];
const TYPES: InquiryType[] = ["quote", "shipment", "contact"];

export default async function InquiriesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const status = STATUSES.includes(sp.status as InquiryStatus) ? (sp.status as InquiryStatus) : undefined;
  const type = TYPES.includes(sp.type as InquiryType) ? (sp.type as InquiryType) : undefined;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  const { rows, hasNext } = await listInquiries({ status, type, page });

  const href = (next: { status?: string; type?: string }) => {
    const qs = new URLSearchParams();
    const s = "status" in next ? next.status : status;
    const t = "type" in next ? next.type : type;
    if (s) qs.set("status", s);
    if (t) qs.set("type", t);
    const str = qs.toString();
    return str ? `/admin/inquiries?${str}` : "/admin/inquiries";
  };

  return (
    <>
      <PageHeader
        title="Inquiries"
        description="Quote requests, shipment requests and contact messages submitted through the website."
      />

      <div className="flex flex-wrap gap-x-8 gap-y-3 mb-6">
        <Filter label="Status" current={status} options={[undefined, ...STATUSES]} hrefFor={(v) => href({ status: v })} />
        <Filter label="Type" current={type} options={[undefined, ...TYPES]} hrefFor={(v) => href({ type: v })} />
      </div>

      {rows.length === 0 ? (
        <div className="border border-dashed border-border-strong rounded-sm p-8 text-brand-inkSoft">
          {status || type
            ? "No inquiries match those filters."
            : "No inquiries yet. Quote requests and contact messages will appear here."}
        </div>
      ) : (
        <div className="border border-border rounded-sm bg-brand-surface overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-brand-inkSoft border-b border-border">
                <th className="font-semibold px-4 py-3">From</th>
                <th className="font-semibold px-4 py-3">Type</th>
                <th className="font-semibold px-4 py-3">Category</th>
                <th className="font-semibold px-4 py-3">Received</th>
                <th className="font-semibold px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((q) => (
                <tr key={q.id} className="hover:bg-brand-bgAlt">
                  <td className="px-4 py-3">
                    <Link href={`/admin/inquiries/${q.id}`} className="font-display font-bold text-brand-ink hover:text-brand-teal">
                      {q.name}
                    </Link>
                    {q.company && <p className="text-[0.78rem] text-brand-inkSoft">{q.company}</p>}
                  </td>
                  <td className="px-4 py-3 text-brand-inkSoft">{INQUIRY_TYPE_LABELS[q.type]}</td>
                  <td className="px-4 py-3 text-brand-inkSoft">{q.category ?? "—"}</td>
                  <td className="px-4 py-3 text-brand-inkSoft whitespace-nowrap">{formatDateTime(q.createdAt)}</td>
                  <td className="px-4 py-3">
                    <InquiryStatusBadge status={q.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination basePath="/admin/inquiries" params={{ status, type }} page={page} hasNext={hasNext} />
    </>
  );
}

function Filter({
  label,
  current,
  options,
  hrefFor,
}: {
  label: string;
  current: string | undefined;
  options: (string | undefined)[];
  hrefFor: (value: string | undefined) => string;
}) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-brand-inkSoft">{label}:</span>
      {options.map((option) => (
        <Link
          key={option ?? "all"}
          href={hrefFor(option)}
          aria-current={option === current ? "true" : undefined}
          className={cn(
            "px-3 py-1.5 rounded-sm border font-display font-semibold capitalize",
            option === current
              ? "border-brand-teal bg-brand-tealSoft text-brand-teal"
              : "border-border text-brand-inkSoft hover:border-border-strong"
          )}
        >
          {option ?? "All"}
        </Link>
      ))}
    </div>
  );
}
