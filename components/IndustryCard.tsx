import Link from "next/link";
import { Icon } from "@/components/icons";
import { PhotoOrFallback } from "@/components/PhotoOrFallback";
import { getProductBySlug } from "@/data/products";
import type { Industry } from "@/data/industries";

export function IndustryCard({ industry }: { industry: Industry }) {
  return (
    <div className="bg-brand-surface border border-border rounded-sm overflow-hidden transition-all hover:border-brand-teal hover:-translate-y-1 hover:shadow-[0_20px_40px_-28px_rgba(10,25,48,0.35)]">
      <PhotoOrFallback
        src={industry.image}
        alt={`${industry.title} sector — KRD Ventures`}
        aspect="16/9"
        fallback={
          <div
            className="flex items-center justify-center bg-brand-tealSoft text-brand-teal w-full"
            style={{ aspectRatio: "16/9" }}
          >
            <Icon name={industry.icon} className="w-10 h-10" />
          </div>
        }
      />
      <div className="p-8">
        <h3 className="font-display font-bold text-[1.2rem] text-brand-ink mb-2">{industry.title}</h3>
        <p className="text-sm text-brand-inkSoft leading-relaxed mb-5">{industry.desc}</p>
        <div className="flex flex-wrap gap-2">
          {industry.productSlugs.map((slug) => {
            const product = getProductBySlug(slug);
            if (!product) return null;
            return (
              <Link
                key={slug}
                href={`/products/${slug}`}
                className="text-xs border border-border rounded-full px-2.5 py-1 text-brand-inkSoft hover:border-brand-teal hover:text-brand-ink transition-colors"
              >
                {product.title}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
