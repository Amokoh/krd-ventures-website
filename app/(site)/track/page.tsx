import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { TrackingForm } from "@/components/TrackingForm";
import { TrackingResult } from "@/components/TrackingResult";
import { Button } from "@/components/ui/button";
import { contactInfo } from "@/data/site";
import { getShipment } from "@/lib/tracking";
import { trackingNumberSchema } from "@/lib/tracking-shared";

type SearchParams = Promise<{ number?: string | string[] }>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const { number } = await searchParams;
  return {
    title: "Track your delivery",
    description: "Check the status of your KRD Ventures delivery with your tracking number.",
    // Individual lookups shouldn't end up in search results.
    robots: number ? { index: false, follow: false } : undefined,
  };
}

export default async function TrackPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const rawNumber = Array.isArray(params.number) ? params.number[0] : params.number;

  let content: React.ReactNode = null;

  if (rawNumber) {
    const parsed = trackingNumberSchema.safeParse(rawNumber);

    if (!parsed.success) {
      content = (
        <Notice title="That tracking number doesn't look right">
          {parsed.error.issues[0]?.message} Please check it and try again.
        </Notice>
      );
    } else {
      const result = await getShipment(parsed.data);

      if (result.kind === "found") {
        content = <TrackingResult shipment={result.shipment} isDemo={result.isDemo} />;
      } else if (result.kind === "not_found") {
        content = (
          <Notice title="We couldn't find that delivery">
            Double-check the tracking number and try again. If it still doesn&apos;t work, contact us
            and we&apos;ll look into it.
            <ContactActions />
          </Notice>
        );
      } else {
        content = (
          <Notice title="Online tracking isn't available yet">
            You can still get an update on your delivery by contacting the KRD Ventures team.
            <ContactActions />
          </Notice>
        );
      }
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Delivery tracking"
        title="Track your delivery."
        description="Enter the tracking number you were given to see where your delivery is."
        maxTitleWidth="16ch"
      />
      <section className="mx-auto max-w-[1240px] px-6 md:px-10 pb-24">
        <div className="max-w-3xl">
          <div className="mb-10 max-w-xl">
            <TrackingForm defaultNumber={rawNumber ?? ""} />
          </div>
          {content}
        </div>
      </section>
    </>
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-border rounded-sm bg-brand-bgAlt p-6 md:p-8">
      <p className="font-display font-bold text-lg text-brand-ink mb-2">{title}</p>
      <div className="text-brand-inkSoft leading-relaxed">{children}</div>
    </div>
  );
}

function ContactActions() {
  return (
    <div className="flex flex-wrap gap-3 mt-5">
      <Button asChild variant="secondary" size="sm">
        <a href={contactInfo.phoneHref}>Call {contactInfo.phoneDisplay}</a>
      </Button>
      <Button asChild variant="secondary" size="sm">
        <Link href="/contact">Contact us</Link>
      </Button>
    </div>
  );
}
