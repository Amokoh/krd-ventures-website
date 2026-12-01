import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { QuoteForm } from "@/components/QuoteForm";

export const metadata: Metadata = {
  title: "Request a Quote",
  description: "Tell KRD Ventures what you need sourced, moved or supplied and get a quotation.",
};

export default async function RequestQuotePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      <PageHero
        eyebrow="Request a quote"
        title="Tell us what you need sourced, moved or supplied."
        description="Fields marked * are required. We'll respond with a quotation based on your requirements."
        maxTitleWidth="18ch"
      />
      <section className="mx-auto max-w-[1240px] px-6 md:px-10 pb-28">
        <QuoteForm defaultCategory={params.category} />
      </section>
    </>
  );
}
