import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { IndustryCard } from "@/components/IndustryCard";
import { Reveal } from "@/components/Reveal";
import { industries } from "@/data/industries";

export const metadata: Metadata = {
  title: "Industries",
  description:
    "KRD Ventures supports Corporate, Healthcare, Education, Construction and Industrial sectors with tailored procurement and logistics.",
};

export default function IndustriesPage() {
  return (
    <>
      <PageHero
        eyebrow="Who we serve"
        title="Sectors we support."
        description="KRD's capabilities are organized around the sectors that rely on us most for consistent, well-managed supply."
        maxTitleWidth="16ch"
      />
      <section className="mx-auto max-w-[1240px] px-6 md:px-10 pb-24 grid md:grid-cols-2 gap-5">
        {industries.map((ind, i) => (
          <Reveal key={ind.slug} delay={(i % 2) * 0.08}>
            <IndustryCard industry={ind} />
          </Reveal>
        ))}
      </section>
    </>
  );
}
