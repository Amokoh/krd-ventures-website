import { cn } from "@/lib/utils";

/**
 * Generic placeholder block for imagery/embeds not supplied by the client
 * (e.g. a map embed, or real photography once KRD provides it).
 * Swap the children for a real <Image> or iframe embed when available.
 */
export function ImageSection({
  label,
  aspect = "16/9",
  className,
}: {
  label: string;
  aspect?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border border-border rounded-sm bg-brand-bgAlt flex items-center justify-center text-center px-6",
        className
      )}
      style={{ aspectRatio: aspect }}
    >
      <p className="text-sm text-brand-inkSoft">{label}</p>
    </div>
  );
}
