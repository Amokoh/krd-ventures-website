import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PhotoOrFallback } from "@/components/PhotoOrFallback";
import { ProcessTimeline } from "@/components/ProcessTimeline";
import { SolutionCard } from "@/components/SolutionCard";
import { ProductCard } from "@/components/ProductCard";
import { WhyKRDRow } from "@/components/WhyKRDCard";
import { Reveal } from "@/components/Reveal";
import { TrackingForm } from "@/components/TrackingForm";
import { HeroGraphic } from "@/components/HeroGraphic";
import { solutions } from "@/data/solutions";
import { products } from "@/data/products";
import { whyKrd } from "@/data/values";

export default function HomePage() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden min-h-[560px] md:min-h-[680px] flex items-center">
        <PhotoOrFallback
          src="/images/hero.jpg"
          alt="KRD Ventures warehouse and logistics operations"
          className="absolute inset-0"
          priority
          fallback={<div className="absolute inset-0 bg-brand-navy" />}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, color-mix(in srgb, var(--brand-navy) 94%, transparent) 0%, color-mix(in srgb, var(--brand-navy) 78%, transparent) 45%, color-mix(in srgb, var(--brand-navy) 35%, transparent) 100%)",
          }}
        />
        <div className="relative z-10 mx-auto max-w-[1240px] px-6 md:px-10 py-20 w-full">
          <div className="max-w-2xl">
            <p className="font-display font-bold text-[0.72rem] tracking-[0.14em] text-brand-teal mb-5">
              Procurement &amp; Logistics Partner &mdash; Nairobi, Kenya
            </p>
            <h1 className="font-display font-extrabold leading-[0.96] tracking-tight text-white text-[clamp(2.6rem,7vw,5.2rem)]">
              PROCUREMENT.
              <br />
              LOGISTICS.
              <br />
              <span className="text-brand-teal">DELIVERED.</span>
            </h1>
            <p className="mt-7 text-[1.09rem] leading-relaxed text-white/80 max-w-[58ch]">
              Integrated supply and logistics solutions for organizations that need things sourced,
              moved and delivered without disruption.
            </p>
            <div className="flex flex-wrap gap-4 mt-9">
              <Button asChild size="lg">
                <Link href="/request-quote">Request a Quote</Link>
              </Button>
              <Button asChild variant="ghostOnNavy" size="lg">
                <Link href="/solutions">Explore our solutions</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* TRACK A DELIVERY */}
      <section className="relative z-20 -mt-10 md:-mt-14 pb-12 md:pb-16" aria-labelledby="track-heading">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10">
          <div className="grid md:grid-cols-12 gap-6 md:gap-10 items-center border border-border rounded-sm bg-brand-surface p-6 md:p-8 shadow-[0_24px_48px_-28px_rgba(10,25,48,0.4)]">
            <div className="md:col-span-5">
              <h2
                id="track-heading"
                className="font-display font-extrabold text-xl md:text-2xl text-brand-ink"
              >
                Track your delivery
              </h2>
              <p className="mt-1.5 text-sm text-brand-inkSoft">
                Enter your tracking number to see the latest status.
              </p>
            </div>
            <div className="md:col-span-7">
              <TrackingForm />
              <p className="mt-3 text-sm text-brand-inkSoft">
                Need to ship something?{" "}
                <Link href="/request-shipment" className="font-semibold text-brand-teal hover:underline">
                  Request a shipment &rarr;
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* INTRO / PROCESS */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-20 md:py-28">
          <div className="grid md:grid-cols-12 gap-10 mb-16">
            <Reveal className="md:col-span-7">
              <h2 className="font-display font-extrabold leading-[1.04] tracking-tight text-brand-ink text-[clamp(2rem,4.4vw,3.1rem)]">
                One partner.
                <br />
                Multiple supply needs.
              </h2>
            </Reveal>
            <Reveal className="md:col-span-5 flex items-end" delay={0.1}>
              <p className="text-[1.09rem] leading-relaxed text-brand-inkSoft max-w-[58ch]">
                KRD Ventures provides integrated procurement, logistics and supply solutions for
                institutional, commercial and industrial organizations — one point of contact
                instead of a fragmented vendor list.
              </p>
            </Reveal>
          </div>
          <Reveal>
            <ProcessTimeline />
          </Reveal>
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="border-t border-border bg-brand-bgAlt">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-20 md:py-28">
          <Reveal className="flex items-end justify-between flex-wrap gap-6 mb-12">
            <h2 className="font-display font-extrabold leading-[1.04] tracking-tight text-brand-ink text-[clamp(2rem,4.4vw,3.1rem)]">
              What we do
            </h2>
            <Link href="/solutions" className="font-display font-semibold text-sm text-brand-inkSoft hover:text-brand-ink transition-colors">
              All solutions &rarr;
            </Link>
          </Reveal>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {solutions.map((s, i) => (
              <Reveal key={s.slug} delay={i * 0.06}>
                <SolutionCard solution={s} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SHIPPING & DELIVERY */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-20 md:py-28 grid lg:grid-cols-12 gap-10 items-center">
          <Reveal className="lg:col-span-6">
            <p className="font-display font-bold text-[0.72rem] tracking-[0.14em] text-brand-teal mb-4">
              Shipping &amp; delivery
            </p>
            <h2 className="font-display font-extrabold leading-[1.04] tracking-tight text-brand-ink text-[clamp(2rem,4.4vw,3.1rem)]">
              Moving something across borders?
            </h2>
            <p className="mt-5 text-[1.05rem] leading-relaxed text-brand-inkSoft max-w-[52ch]">
              Request a shipment, get a quotation from KRD, and follow your delivery online with a tracking number.
              Air, sea and road, managed end to end.
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <Button asChild size="lg">
                <Link href="/request-shipment">Request a shipment</Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/shipping">How shipping works</Link>
              </Button>
            </div>
          </Reveal>
          <Reveal className="lg:col-span-6" delay={0.1}>
            <HeroGraphic />
          </Reveal>
        </div>
      </section>

      {/* PRODUCT PORTFOLIO */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-20 md:py-28">
          <Reveal className="flex items-end justify-between flex-wrap gap-6 mb-12">
            <h2 className="font-display font-extrabold leading-[1.04] tracking-tight text-brand-ink text-[clamp(2rem,4.4vw,3.1rem)]">
              Our product portfolio
            </h2>
            <Link href="/products" className="font-display font-semibold text-sm text-brand-inkSoft hover:text-brand-ink transition-colors">
              View all categories &rarr;
            </Link>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {products.slice(0, 5).map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.05}>
                <ProductCard product={p} compact />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* WHY KRD TEASER */}
      <section className="border-t border-border bg-brand-navy">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-20 md:py-28">
          <Reveal>
            <p className="font-display font-bold text-[0.72rem] tracking-[0.14em] text-brand-teal mb-4">
              Why partner with KRD
            </p>
            <h2 className="font-display font-extrabold leading-[1.04] tracking-tight text-white text-[clamp(2rem,4.4vw,3.1rem)] mb-12 max-w-[22ch]">
              Built for organizations that can&apos;t afford supply chain guesswork.
            </h2>
          </Reveal>
          <div>
            {whyKrd.slice(0, 3).map((w, i) => (
              <WhyKRDRow key={w.title} point={w} index={i} light bordered={i > 0} />
            ))}
          </div>
          <Reveal className="mt-8">
            <Link
              href="/why-krd"
              className="font-display font-bold text-sm text-brand-teal"
            >
              See all five reasons &rarr;
            </Link>
          </Reveal>
        </div>
      </section>

      {/* CTA BAND */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-16 md:py-20 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <h3 className="font-display font-extrabold text-brand-ink text-[clamp(1.6rem,3vw,2.3rem)] max-w-[20ch]">
            Ready to simplify your supply chain?
          </h3>
          <Button asChild size="lg">
            <Link href="/request-quote">Request a Quote</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
