import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { solutions } from "@/data/solutions";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Logistics, import & export, distribution, and procurement & supplies — four disciplines delivered by one accountable partner.",
};

export default function SolutionsPage() {
  return (
    <>
      <PageHero
        eyebrow="What we do"
        title="Four disciplines. One accountable partner."
        description="Each solution can stand alone or work together as one coordinated supply chain — sourced, moved and delivered under a single point of contact."
        maxTitleWidth="18ch"
      />
      <section className="mx-auto max-w-[1240px] px-6 md:px-10 pb-24">
        {solutions.map((s, i) => (
          <Reveal key={s.slug}>
            <div
              className={`grid md:grid-cols-12 gap-8 py-12 items-start ${
                i > 0 ? "border-t border-border" : ""
              }`}
            >
              <div className="md:col-span-1">
                <div className="w-[46px] h-[46px] flex items-center justify-center border border-border bg-brand-tealSoft text-brand-teal rounded-sm">
                  <Icon name={s.icon} />
                </div>
              </div>
              <div className="md:col-span-5">
                <h3 className="font-display font-bold text-[1.6rem] text-brand-ink">{s.title}</h3>
              </div>
              <div className="md:col-span-6">
                <p className="text-[1.09rem] leading-relaxed text-brand-inkSoft max-w-[58ch]">
                  {s.long}
                </p>
                <Link
                  href="/request-quote"
                  className="font-display font-bold text-sm text-brand-teal mt-4 inline-block"
                >
                  Request a quote &rarr;
                </Link>
              </div>
            </div>
          </Reveal>
        ))}
      </section>
    </>
  );
}
