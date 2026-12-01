import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { PhotoOrFallback } from "@/components/PhotoOrFallback";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { products, getProductBySlug } from "@/data/products";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Product category not found" };
  return {
    title: product.title,
    description: product.desc,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const otherProducts = products.filter((p) => p.slug !== slug).slice(0, 8);

  return (
    <section className="mx-auto max-w-[1240px] px-6 md:px-10 pt-10 pb-24">
      <Breadcrumbs items={[{ label: "Products", href: "/products" }, { label: product.title }]} />
      <div className="grid md:grid-cols-12 gap-12">
        <div className="md:col-span-7">
          <div className="w-14 h-14 flex items-center justify-center border border-border bg-brand-tealSoft text-brand-teal rounded-sm mb-6">
            <Icon name={product.icon} className="w-7 h-7" />
          </div>
          <h1 className="font-display font-extrabold leading-[1.04] tracking-tight text-brand-ink text-[clamp(2rem,4.4vw,3.1rem)] mb-5">
            {product.title}
          </h1>
          <p className="text-[1.09rem] leading-relaxed text-brand-inkSoft max-w-[58ch] mb-8">
            {product.desc}
          </p>

          <h3 className="font-display font-bold text-sm text-brand-ink mb-4">Typical products</h3>
          <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2 mb-8">
            {product.items.map((item) => (
              <li key={item} className="text-sm text-brand-inkSoft flex items-start gap-2">
                <span className="text-brand-teal">&mdash;</span>
                {item}
              </li>
            ))}
          </ul>

          <h3 className="font-display font-bold text-sm text-brand-ink mb-3">
            Typically supplied to
          </h3>
          <p className="text-sm text-brand-inkSoft mb-8">{product.users.join(", ")}</p>

          <Button asChild size="lg">
            <Link href={`/request-quote?category=${encodeURIComponent(product.quoteCategory)}`}>
              Request a quote for this category
            </Link>
          </Button>
        </div>

        <div className="md:col-span-5">
          <PhotoOrFallback
            src={product.image}
            alt={`${product.title} — KRD Ventures`}
            aspect="4/3"
            className="rounded-sm border border-border mb-6"
            fallback={
              <div
                className="flex items-center justify-center bg-brand-tealSoft text-brand-teal w-full rounded-sm border border-border mb-6"
                style={{ aspectRatio: "4/3" }}
              >
                <Icon name={product.icon} className="w-12 h-12" />
              </div>
            }
          />
          <div className="border border-border rounded-sm p-7 bg-brand-bgAlt">
            <p className="font-display font-bold text-sm text-brand-teal mb-4">Other categories</p>
            <ul className="space-y-2">
              {otherProducts.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/products/${p.slug}`}
                    className="text-sm text-brand-inkSoft hover:text-brand-ink transition-colors"
                  >
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
