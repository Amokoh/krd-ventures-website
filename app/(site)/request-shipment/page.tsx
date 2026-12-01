import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { ShipmentRequestForm } from "@/components/ShipmentRequestForm";

export const metadata: Metadata = {
  title: "Request a shipment",
  description:
    "Tell KRD Ventures what you need shipped and where it's going, and get a quotation for international shipping and delivery.",
};

export default async function RequestShipmentPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;

  return (
    <>
      <PageHero
        eyebrow="Request a shipment"
        title="Tell us what to move, and where to."
        description="Fields marked * are required. We'll review your request and reply with a quotation."
        maxTitleWidth="18ch"
      />
      <section className="mx-auto max-w-[1240px] px-6 md:px-10 pb-28">
        <ShipmentRequestForm defaultService={service} />
      </section>
    </>
  );
}
