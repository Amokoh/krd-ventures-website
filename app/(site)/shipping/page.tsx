import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { TrackingForm } from "@/components/TrackingForm";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Shipping & delivery",
  description:
    "International shipping and delivery with KRD Ventures. Request a shipment, get a quotation, and track your delivery online.",
};

const STEPS = [
  { title: "Request", body: "Tell us what you're shipping, where it's collected and where it's going." },
  { title: "Quotation", body: "The KRD team reviews your request and replies with a quotation before anything is arranged." },
  { title: "We arrange it", body: "KRD coordinates the transport and supports the customs and documentation the route requires." },
  { title: "Track it", body: "You're given a tracking number and can follow the status online at any time." },
];

const MODES: { icon: IconName; title: string; body: string; service: string }[] = [
  {
    icon: "plane",
    title: "Air freight",
    body: "For time-sensitive or high-value consignments where speed matters most.",
    service: "air",
  },
  {
    icon: "ship",
    title: "Sea freight",
    body: "For larger volumes where cost matters more than speed.",
    service: "sea",
  },
  {
    icon: "truck",
    title: "Road freight",
    body: "For regional movements and final delivery to the door.",
    service: "road",
  },
];

const NEEDS = [
  "What you're shipping, with the number of packages, weight and dimensions if you have them",
  "The city and country to collect from, and the city and country to deliver to",
  "Whether the cargo includes dangerous goods such as batteries, chemicals or flammable items",
  "Your preferred pickup date, if you have one",
];

export default function ShippingPage() {
  return (
    <>
      <PageHero
        eyebrow="Shipping & delivery"
        title="International shipping, managed end to end."
        description="Tell us what you need moved and where it's going. KRD coordinates the shipment, and you follow every step online with a tracking number."
        maxTitleWidth="20ch"
      />
      <div className="mx-auto max-w-[1240px] px-6 md:px-10 pb-16 flex flex-wrap gap-4">
        <Button asChild size="lg">
          <Link href="/request-shipment">Request a shipment</Link>
        </Button>
        <Button asChild variant="secondary" size="lg">
          <Link href="/track">Track a delivery</Link>
        </Button>
      </div>

      {/* How it works */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-20 md:py-24">
          <Reveal>
            <h2 className="font-display font-extrabold leading-[1.04] tracking-tight text-brand-ink text-[clamp(1.8rem,3.6vw,2.6rem)] mb-12">
              How it works
            </h2>
          </Reveal>
          <ol className="grid md:grid-cols-4 gap-6">
            {STEPS.map((step, i) => (
              <li key={step.title} className="list-none">
                <Reveal delay={i * 0.06}>
                  <div className="border-t-2 border-brand-teal pt-5">
                    <p className="font-display font-extrabold text-sm text-brand-teal mb-2">0{i + 1}</p>
                    <h3 className="font-display font-bold text-lg text-brand-ink mb-2">{step.title}</h3>
                    <p className="text-sm text-brand-inkSoft leading-relaxed">{step.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Modes */}
      <section className="border-t border-border bg-brand-bgAlt">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-20 md:py-24">
          <Reveal>
            <h2 className="font-display font-extrabold leading-[1.04] tracking-tight text-brand-ink text-[clamp(1.8rem,3.6vw,2.6rem)] mb-3">
              Ways to move your cargo
            </h2>
            <p className="text-brand-inkSoft max-w-[58ch] mb-12">
              Not sure which suits your shipment? Choose &ldquo;Not sure&rdquo; on the request form and we&apos;ll advise.
            </p>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-5">
            {MODES.map((mode, i) => (
              <Reveal key={mode.title} delay={i * 0.06}>
                <Link
                  href={`/request-shipment?service=${mode.service}`}
                  className="group flex h-full flex-col bg-brand-surface border border-border rounded-sm p-7 transition-all hover:border-brand-teal hover:-translate-y-1"
                >
                  <div className="w-[46px] h-[46px] flex items-center justify-center border border-border bg-brand-tealSoft text-brand-teal rounded-sm mb-6">
                    <Icon name={mode.icon} />
                  </div>
                  <h3 className="font-display font-bold text-[1.2rem] text-brand-ink mb-2">{mode.title}</h3>
                  <p className="text-sm text-brand-inkSoft leading-relaxed flex-1">{mode.body}</p>
                  <span className="font-display font-bold text-sm text-brand-teal mt-5">Request this &rarr;</span>
                </Link>
              </Reveal>
            ))}
          </div>
          <p className="text-[0.85rem] text-brand-inkSoft mt-8 max-w-[70ch]">
            Availability, routing and timing depend on the route and the cargo. We confirm them in your quotation.
          </p>
        </div>
      </section>

      {/* What we need */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-20 md:py-24 grid md:grid-cols-12 gap-10">
          <Reveal className="md:col-span-5">
            <h2 className="font-display font-extrabold leading-[1.04] tracking-tight text-brand-ink text-[clamp(1.8rem,3.6vw,2.6rem)]">
              What we&apos;ll ask you for
            </h2>
          </Reveal>
          <Reveal className="md:col-span-7" delay={0.08}>
            <ul className="space-y-4">
              {NEEDS.map((need) => (
                <li key={need} className="flex gap-3 text-brand-inkSoft leading-relaxed">
                  <span className="text-brand-teal mt-0.5">&mdash;</span>
                  <span>{need}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Track */}
      <section className="border-t border-border bg-brand-navy">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-16 md:py-20 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5">
            <h2 className="font-display font-extrabold text-2xl md:text-3xl text-white">Already shipped with us?</h2>
            <p className="mt-2 text-white/75">Enter your tracking number to see where your delivery is.</p>
          </div>
          <div className="md:col-span-7">
            <TrackingForm />
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-[1240px] px-6 md:px-10 py-16 md:py-20 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <h3 className="font-display font-extrabold text-brand-ink text-[clamp(1.6rem,3vw,2.3rem)] max-w-[22ch]">
            Ready to move something?
          </h3>
          <Button asChild size="lg">
            <Link href="/request-shipment">Request a shipment</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
