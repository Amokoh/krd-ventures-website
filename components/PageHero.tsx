import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  description,
  maxTitleWidth = "18ch",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  maxTitleWidth?: string;
}) {
  return (
    <div className="mx-auto max-w-[1240px] px-6 md:px-10 pt-14 pb-10 md:pt-20">
      <p className="font-display font-bold text-[0.72rem] tracking-[0.14em] text-brand-teal mb-4">
        {eyebrow}
      </p>
      <h1
        className={cn(
          "font-display font-extrabold leading-[1.04] tracking-tight text-brand-ink text-[clamp(2rem,4.4vw,3.1rem)]"
        )}
        style={{ maxWidth: maxTitleWidth }}
      >
        {title}
      </h1>
      {description && (
        <p className="mt-6 text-[1.05rem] leading-relaxed text-brand-inkSoft max-w-[58ch]">
          {description}
        </p>
      )}
    </div>
  );
}
