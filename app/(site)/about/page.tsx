import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/PageHero";
import { PhotoOrFallback } from "@/components/PhotoOrFallback";
import { ValueCard } from "@/components/ValueCard";
import { Reveal } from "@/components/Reveal";
import { values } from "@/data/values";

export const metadata: Metadata = {
  title: "About",
  description:
    "KRD Ventures operates at the intersection of logistics and procurement, providing end-to-end supply chain solutions for institutional, commercial and industrial sectors.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About KRD Ventures"
        title="Built around operational reliability."
        maxTitleWidth="16ch"
      />

      <section className="mx-auto max-w-[1240px] px-6 md:px-10 grid md:grid-cols-12 gap-10 py-14">
        <div className="md:col-span-7 space-y-5">
          <p className="text-[1.09rem] leading-relaxed text-brand-inkSoft max-w-[58ch]">
            KRD Ventures operates at the intersection of logistics and procurement, providing
            end-to-end supply chain solutions for institutional, commercial and industrial
            sectors.
          </p>
          <p className="text-[1.09rem] leading-relaxed text-brand-inkSoft max-w-[58ch]">
            Our operational framework combines freight management with targeted material
            sourcing — serving corporate offices, educational institutions, healthcare facilities
            and large-scale construction developments.
          </p>
          <p className="text-[1.09rem] leading-relaxed text-brand-inkSoft max-w-[58ch]">
            By streamlining procurement pipelines and using data-driven inventory management, we
            remove operational bottlenecks so our partners can scale, reduce overhead, and keep
            core business functions running without interruption.
          </p>
          <Button variant="secondary" asChild className="mt-2">
            <a href="/KRD-Ventures-Company-Profile.pdf" download>
              Download company profile (PDF)
            </a>
          </Button>
        </div>
        <div className="md:col-span-5">
          <PhotoOrFallback
            src="/images/about.jpg"
            alt="Inside a KRD Ventures warehouse"
            aspect="4/3"
            className="rounded-sm border border-border mb-6"
            fallback={null}
          />
          <div className="border border-border rounded-sm p-8 bg-brand-bgAlt">
            <p className="font-display font-bold text-sm text-brand-teal mb-3">Our DNA</p>
            <p className="text-[0.95rem] leading-relaxed text-brand-inkSoft">
              Our organizational approach is built on operational precision, scalability and
              systematic risk mitigation — structurally aligned to optimize procurement
              lifecycles, deliver seamless logistical execution, and support long-term continuity
              for our partners.
            </p>
          </div>
        </div>
      </section>

      {/* VISION / MISSION */}
      <section className="border-t border-border bg-brand-navy">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-20 grid md:grid-cols-2 gap-14">
          <Reveal>
            <p className="font-display font-bold text-[0.72rem] tracking-[0.14em] text-brand-teal mb-5">
              Vision
            </p>
            <p className="font-display font-extrabold text-white leading-[1.15] text-[clamp(1.6rem,3.4vw,2.5rem)]">
              To be a logistics architect that standardizes procurement excellence across the
              organizations we serve.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="font-display font-bold text-[0.72rem] tracking-[0.14em] text-brand-teal mb-5">
              Mission
            </p>
            <p className="font-display font-extrabold text-white leading-[1.15] text-[clamp(1.6rem,3.4vw,2.5rem)]">
              To engineer resilient supply chains and execute precise procurement strategies that
              drive measurable growth for our partners.
            </p>
          </Reveal>
        </div>
      </section>

      {/* CORE VALUES */}
      <section className="mx-auto max-w-[1240px] px-6 md:px-10 py-20 md:py-28">
        <Reveal>
          <h2 className="font-display font-extrabold leading-[1.04] tracking-tight text-brand-ink text-[clamp(2rem,4.4vw,3.1rem)] mb-12">
            Our core values
          </h2>
        </Reveal>
        <div className="grid md:grid-cols-5 gap-5">
          {values.map((v, i) => (
            <Reveal key={v.n} delay={i * 0.06}>
              <ValueCard value={v} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
