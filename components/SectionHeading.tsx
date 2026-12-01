import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
  light = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
  light?: boolean;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      {eyebrow && (
        <p className="font-display font-bold text-[0.72rem] tracking-[0.14em] text-brand-teal mb-4">
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          "font-display font-extrabold leading-[1.04] tracking-tight text-[clamp(2rem,4.4vw,3.1rem)]",
          light ? "text-white" : "text-brand-ink"
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-5 text-[1.05rem] leading-relaxed max-w-[58ch]",
            light ? "text-white/75" : "text-brand-inkSoft"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
