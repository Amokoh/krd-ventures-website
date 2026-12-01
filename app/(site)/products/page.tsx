import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { products } from "@/data/products";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Ten product categories sourced and supplied through KRD Ventures' vetted vendor networks and procurement process.",
};

export default function ProductsPage() {
  return (
    <>
      <PageHero
        eyebrow="Product portfolio"
        title="Sourced and supplied across ten categories."
        description="Every category below is fulfilled through vetted vendor networks and KRD's own procurement and logistics process. Select a category to see what's included."
        maxTitleWidth="20ch"
      />
      <section className="mx-auto max-w-[1240px] px-6 md:px-10 pb-24">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((p, i) => (
            <Reveal key={p.slug} delay={(i % 3) * 0.06}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
