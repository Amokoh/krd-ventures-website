import Link from "next/link";
import { Icon } from "@/components/icons";
import type { Solution } from "@/data/solutions";

export function SolutionCard({ solution }: { solution: Solution }) {
  return (
    <Link
      href="/solutions"
      className="group card flex flex-col p-7 bg-brand-surface border border-border rounded-sm transition-all hover:border-brand-teal hover:-translate-y-1 hover:shadow-[0_20px_40px_-28px_rgba(10,25,48,0.35)]"
    >
      <div className="w-[46px] h-[46px] flex items-center justify-center border border-border bg-brand-tealSoft text-brand-teal rounded-sm mb-6">
        <Icon name={solution.icon} />
      </div>
      <h3 className="font-display font-bold text-[1.2rem] leading-snug text-brand-ink mb-2">
        {solution.title}
      </h3>
      <p className="text-sm text-brand-inkSoft leading-relaxed flex-1">{solution.short}</p>
      <span className="font-display font-bold text-sm text-brand-teal mt-5">Explore &rarr;</span>
    </Link>
  );
}
