import Link from "next/link";
import { Icon } from "@/components/icons";
import { PhotoOrFallback } from "@/components/PhotoOrFallback";
import type { Product } from "@/data/products";
import { cn } from "@/lib/utils";

export function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  const aspect = compact ? "1/1" : "4/3";

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col bg-brand-surface border border-border rounded-sm overflow-hidden transition-all hover:border-brand-teal hover:-translate-y-1 hover:shadow-[0_20px_40px_-28px_rgba(10,25,48,0.35)]"
    >
      <PhotoOrFallback
        src={product.image}
        alt={`${product.title} — KRD Ventures`}
        aspect={aspect}
        className="transition-transform duration-500 group-hover:scale-[1.03]"
        fallback={
          <div
            className="flex items-center justify-center bg-brand-tealSoft text-brand-teal w-full"
            style={{ aspectRatio: aspect }}
          >
            <Icon name={product.icon} className={compact ? "w-7 h-7" : "w-10 h-10"} />
          </div>
        }
      />
      <div className={cn("flex flex-col flex-1", compact ? "p-5" : "p-6")}>
        <h3
          className={cn(
            "font-display font-bold text-brand-ink leading-snug mb-2",
            compact ? "text-sm" : "text-[1.2rem]"
          )}
        >
          {product.title}
        </h3>
        {!compact && (
          <p className="text-sm text-brand-inkSoft leading-relaxed flex-1">{product.desc}</p>
        )}
        <span
          className={cn(
            "font-display font-bold text-brand-teal",
            compact ? "text-xs mt-auto" : "text-sm mt-5"
          )}
        >
          Explore &rarr;
        </span>
      </div>
    </Link>
  );
}
