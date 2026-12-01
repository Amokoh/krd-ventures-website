import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { WhyKRDRow } from "@/components/WhyKRDCard";
import { Reveal } from "@/components/Reveal";
import { whyKrd } from "@/data/values";

export const metadata: Metadata = {
  title: "Why KRD",
  description: "Five reasons procurement teams choose KRD Ventures as their supply chain partner.",
};

export default function WhyKrdPage() {
  return (
    <>
      <PageHero
        eyebrow="Why partner with KRD"
        title="Five reasons procurement teams choose us."
        maxTitleWidth="18ch"
      />
      <section className="mx-auto max-w-[1240px] px-6 md:px-10 pb-24">
        {whyKrd.map((w, i) => (
          <Reveal key={w.title}>
            <WhyKRDRow point={w} index={i} bordered={i > 0} />
          </Reveal>
        ))}
      </section>
    </>
  );
}
