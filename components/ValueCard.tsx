import type { Value } from "@/data/values";

export function ValueCard({ value }: { value: Value }) {
  return (
    <div className="border border-border rounded-sm p-6">
      <p className="font-display font-extrabold text-2xl text-border-strong mb-4">{value.n}</p>
      <h3 className="font-display font-bold text-sm text-brand-ink mb-2">{value.title}</h3>
      <p className="text-[0.86rem] text-brand-inkSoft leading-relaxed">{value.desc}</p>
    </div>
  );
}
