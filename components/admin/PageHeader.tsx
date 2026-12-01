export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
      <div>
        <h1 className="font-display font-extrabold text-2xl md:text-3xl text-brand-ink">{title}</h1>
        {description && <p className="mt-1.5 text-brand-inkSoft">{description}</p>}
      </div>
      {actions}
    </div>
  );
}
