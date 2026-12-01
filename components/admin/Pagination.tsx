import Link from "next/link";

export function Pagination({
  basePath,
  params,
  page,
  hasNext,
}: {
  basePath: string;
  params: Record<string, string | undefined>;
  page: number;
  hasNext: boolean;
}) {
  if (page === 1 && !hasNext) return null;

  const href = (p: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v);
    if (p > 1) qs.set("page", String(p));
    const s = qs.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  const linkClass = "px-4 py-2 border border-border-strong rounded-sm text-sm font-display font-semibold hover:border-brand-teal";
  return (
    <div className="flex items-center justify-between mt-6">
      {page > 1 ? <Link href={href(page - 1)} className={linkClass}>Previous</Link> : <span />}
      <span className="text-sm text-brand-inkSoft">Page {page}</span>
      {hasNext ? <Link href={href(page + 1)} className={linkClass}>Next</Link> : <span />}
    </div>
  );
}
