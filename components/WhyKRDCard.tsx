import { Icon } from "@/components/icons";
import type { WhyKrdPoint } from "@/data/values";
import { cn } from "@/lib/utils";

export function WhyKRDRow({
  point,
  index,
  bordered = true,
  light = false,
}: {
  point: WhyKrdPoint;
  index: number;
  bordered?: boolean;
  light?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid md:grid-cols-12 gap-6 md:gap-8 py-10 items-center",
        bordered && "border-t",
        light ? "border-white/10" : "border-border"
      )}
    >
      <div
        className={cn(
          "md:col-span-1 font-display font-extrabold text-xl",
          light ? "text-white/25" : "text-border-strong"
        )}
      >
        0{index + 1}
      </div>
      <div className="md:col-span-1">
        <div
          className={cn(
            "w-[46px] h-[46px] flex items-center justify-center border rounded-sm",
            light
              ? "border-white/15 bg-white/5 text-brand-teal"
              : "border-border bg-brand-tealSoft text-brand-teal"
          )}
        >
          <Icon name={point.icon} />
        </div>
      </div>
      <div className="md:col-span-4">
        <h3
          className={cn(
            "font-display font-bold text-[1.3rem] leading-snug",
            light ? "text-white" : "text-brand-ink"
          )}
        >
          {point.title}
        </h3>
      </div>
      <div className="md:col-span-6">
        <p className={cn("text-[1.05rem] leading-relaxed", light ? "text-white/75" : "text-brand-inkSoft")}>
          {point.desc}
        </p>
      </div>
    </div>
  );
}
